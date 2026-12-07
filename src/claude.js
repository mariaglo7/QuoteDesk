// Code written with help from Claude (Anthropic)
// Prompts for Claude and strict parsing of its answers. Claude never sets a price.
import { stripDashes, addDays } from './text.js';
import { newId, emptyItem, itemFromService, offerLines, offerItems } from './quote.js';
import { signatureFrom } from './profile.js';
import { PROFESSIONS, chosenProfessions } from './professions.js';

const professionName = (settings) => {
  const labels = chosenProfessions(settings).map((id) => PROFESSIONS.find((p) => p.id === id)?.labelEn).filter(Boolean);
  return labels.length ? `a freelancer working as: ${labels.join(', ')}` : 'a creative freelancer';
};

function voice(profile) {
  const who = [profile.ownerName, profile.businessName && `who runs ${profile.businessName}`].filter(Boolean).join(', ') || 'a freelancer';
  return `You write for ${who}, a creative freelancer.
Their voice: polite, concrete, warm, short sentences, no filler, no sales clichés.
Never use an em dash, an en dash or a spaced hyphen. Use a comma or a colon instead.`;
}

// QuoteDesk writes every client text in English, whatever language the enquiry used.
const ADDRESS_RULE = 'Write in English. Address the client as "you".';

export function buildExtractPrompt(message, settings, today) {
  const services = settings.priceList
    .map((p) => `${p.id}: ${p.nameEn} (${p.category}, unit ${p.unit})`)
    .join('\n');
  const types = settings.clientTypes.map((c) => `${c.id}: ${c.labelEn}`).join('\n');
  return `Read this enquiry sent to ${professionName(settings)} and extract what the client wants. Today is ${today}.

Price list ids:
${services}

Client types:
${types}

Reply only with JSON, no other text, matching:
{
  "name": "client first and last name or empty",
  "company": "company name or empty",
  "clientTypeId": "best guess from the client types",
  "deadline": "YYYY-MM-DD or null",
  "budget": "as written, or null",
  "missing": ["short questions the freelancer should ask, in English"],
  "highlights": ["exact fragments of the enquiry that show a need"],
  "sections": [{
    "type": "services for things the client needs, options for 2 or 3 alternatives of the same need",
    "recommended": 1,
    "items": [{ "serviceId": "id from the list, or null when nothing fits", "name": "short name", "qty": 1, "sourceQuote": "exact fragment of the enquiry" }]
  }]
}

Enquiry:
${message}`;
}

const emptyExtraction = () => ({
  name: '', company: '', clientTypeId: 'sole',
  sections: [], deadline: null, rush: false, budget: null, missing: [], highlights: [],
});

const strings = (v) => (Array.isArray(v) ? v.filter((s) => typeof s === 'string' && s.trim()) : []);
const validDate = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);

function parseItem(raw, settings) {
  const service = settings.priceList.find((p) => p.id === raw?.serviceId);
  const given = raw?.qty ?? null;
  const parsed = Number(given);
  const validQty = Number.isInteger(parsed) && parsed > 0;
  const qty = given !== null && validQty ? parsed : 1;
  const flag = given !== null && !validQty ? { needsCheck: true } : {};
  const sourceQuote = typeof raw?.sourceQuote === 'string' ? raw.sourceQuote : null;
  if (service) return { ...itemFromService(service, qty), sourceQuote, ...flag };
  const name = typeof raw?.name === 'string' && raw.name ? raw.name : sourceQuote ?? '';
  return emptyItem({ name, qty, sourceQuote, ...flag });
}

function parseSection(raw, settings) {
  const items = (Array.isArray(raw?.items) ? raw.items : []).map((i) => parseItem(i, settings));
  if (items.length === 0) return null;
  const base = { id: newId(), eyebrow: '', title: '', intro: '', note: '' };
  if (raw.type === 'options' && items.length >= 2) {
    const kept = items.slice(0, 3);
    const index = Number.isInteger(raw.recommended) && kept[raw.recommended] ? raw.recommended : 1;
    return { ...base, type: 'options', recommendedId: kept[index].id, items: kept };
  }
  return { ...base, type: 'services', items };
}

export function parseExtraction(raw, settings, today) {
  const empty = emptyExtraction();
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const deadline = validDate(raw.deadline);
  return {
    ...empty,
    name: typeof raw.name === 'string' ? raw.name : '',
    company: typeof raw.company === 'string' ? raw.company : '',
    clientTypeId: settings.clientTypes.some((c) => c.id === raw.clientTypeId) ? raw.clientTypeId : 'sole',
    sections: (Array.isArray(raw.sections) ? raw.sections : []).map((s) => parseSection(s, settings)).filter(Boolean),
    deadline,
    rush: deadline !== null && deadline >= today && deadline < addDays(today, 7),
    budget: typeof raw.budget === 'string' ? raw.budget : null,
    missing: strings(raw.missing),
    highlights: strings(raw.highlights),
  };
}

export function buildCopyPrompt({ quote, settings }) {
  const outline = quote.sections.filter((s) => s.type !== 'info').map((s) => ({
    id: s.id, type: s.type, eyebrow: s.eyebrow, title: s.title, intro: s.intro,
    items: (s.items ?? []).map((i) => ({ id: i.id, name: i.name, subtitle: i.subtitle, description: i.description, bullets: i.bullets })),
  }));
  return `${voice(settings.profile)}

Write the text of an offer PDF for ${quote.client.company || quote.client.name || 'the client'}.
${ADDRESS_RULE}
Speak about benefits for this client, not about the freelancer. Never mention prices. Keep existing good text.
needs: 2 to 4 rows naming what the client needs, label is one word, text is one or two sentences.
eyebrow: 1 to 3 words. title: a short heading without a final full stop. intro: at most 2 sentences.
Options: subtitle is a few words, bullets are 3 to 5 short points. Services: description is at most 2 sentences.

Client enquiry:
${quote.sourceMessage || '(none)'}

Offer outline:
${JSON.stringify(outline)}

Reply only with JSON, no other text, matching:
{ "needs": [{ "label": "", "text": "" }],
  "sections": [{ "id": "same id", "eyebrow": "", "title": "", "intro": "", "note": "",
    "items": [{ "id": "same id", "subtitle": "", "description": "", "bullets": [""] }] }] }`;
}

const clean = (v) => stripDashes(v).trim();
const cleanTitle = (v) => clean(v).replace(/\.+$/, '');

function mergeItem(item, raw) {
  if (!raw) return item;
  const merged = { ...item };
  for (const key of ['subtitle', 'description']) if (typeof raw[key] === 'string') merged[key] = clean(raw[key]);
  if (Array.isArray(raw.bullets)) merged.bullets = strings(raw.bullets).map(clean);
  return merged;
}

function mergeSection(section, raw) {
  if (!raw) return section;
  const merged = { ...section };
  for (const key of ['eyebrow', 'intro', 'note']) if (typeof raw[key] === 'string') merged[key] = clean(raw[key]);
  if (typeof raw.title === 'string') merged.title = cleanTitle(raw.title);
  if (section.items) {
    const rawItems = Array.isArray(raw.items) ? raw.items : [];
    merged.items = section.items.map((item) => mergeItem(item, rawItems.find((r) => r?.id === item.id)));
  }
  return merged;
}

export function parseCopy(raw, quote) {
  if (raw === null || typeof raw !== 'object') return quote;
  const rawSections = Array.isArray(raw.sections) ? raw.sections : [];
  const needs = Array.isArray(raw.needs)
    ? raw.needs.filter((n) => typeof n?.label === 'string' && typeof n?.text === 'string').map((n) => ({ label: clean(n.label), text: clean(n.text) }))
    : [];
  return {
    ...quote,
    needs: needs.length ? needs : quote.needs,
    sections: quote.sections.map((s) => mergeSection(s, rawSections.find((r) => r?.id === s.id))),
  };
}

const TONES = {
  default: 'Keep it short and friendly.',
  shorter: 'Make it as short as possible, a few lines.',
  warmer: 'Make it noticeably warmer and more personal, still concise.',
  longer: 'Make it longer and more detailed: what is included in each service, the revision rounds, the deposit and the next steps.',
};

/** The signed link never passes through Claude: one wrong character would break it. */
export function insertLink(text, url) {
  if (!url) return text.replaceAll('{{LINK}}', '').trim();
  return text.includes('{{LINK}}') ? text.replaceAll('{{LINK}}', url) : `${text}\n\n${url}`;
}

function offerFacts({ quote, totals, settings, offerUrl }) {
  const value = quote.sections.find((s) => s.type === 'value');
  return `Client: ${quote.client.name || 'unknown'}, ${quote.client.company || 'no company'}
Prices, never change them and never add new ones:
${offerLines(quote, totals).join('\n')}
${value ? `What the client gains (mention one or two of these):\n${value.points.join('\n')}` : ''}
Online offer link: ${offerUrl ? 'write exactly {{LINK}} where the link belongs' : '(not available, leave it out)'}
Signature, use exactly:
${signatureFrom(settings.profile)}`;
}

export function buildMessagePrompt({ quote, totals, settings, offerUrl, tone = 'default' }) {
  const hosting = totals.hasWebsite ? 'Mention that hosting and the domain are bought by the client on their own account.' : '';
  const missing = quote.missing.length ? `Ask these questions at the end:\n${quote.missing.join('\n')}` : '';
  return `${voice(settings.profile)}

Write a reply to a client, ready to paste into a DM or an email. ${ADDRESS_RULE}
Thank them, summarise the offer with its key prices, mention ${settings.profile.includedRounds} revision rounds are included and that work starts after a 50% deposit by bank transfer, say the PDF offer is attached and give the online link. ${hosting}
${TONES[tone] ?? TONES.default}
${missing}

Client enquiry:
${quote.sourceMessage || '(none)'}

${offerFacts({ quote, totals, settings, offerUrl })}

Reply only with the message text.`;
}

const REWRITES = {
  shorter: 'Make it noticeably shorter, a few lines, but keep every service with its price.',
  longer: 'Make it longer and more detailed: say what is included in each service, the number of revision rounds, the deposit and the next steps.',
  warmer: 'Make it noticeably warmer and more personal: a friendly greeting, thank them for the enquiry and end with a kind closing line.',
};

/** Rewrites the message the user has now, so the buttons build on each other. The signed link is swapped for {{LINK}}. */
export function buildRewritePrompt({ message, action, quote, totals, settings, offerUrl }) {
  const current = offerUrl ? message.replaceAll(offerUrl, '{{LINK}}') : message;
  return `${voice(settings.profile)}

Here is a reply to a client. Rewrite it. ${REWRITES[action]} ${ADDRESS_RULE}
Keep every service name and every price exactly as written: never change them, never drop one and never add new ones. Keep the signature exactly.
${offerUrl ? 'Where the online offer link belongs, write exactly {{LINK}}.' : ''}

Current message:
<<<
${current}
>>>

${offerFacts({ quote, totals, settings, offerUrl })}

Reply only with the message text.`;
}

/** Services or prices from the offer that a text written by Claude leaves out or changes. Empty when all are there. */
export function missingOfferFacts(text, quote, totals) {
  const missing = [];
  for (const { name, amount } of offerItems(quote, totals)) {
    if (!text.includes(name)) missing.push(name);
    else if (!text.includes(amount)) missing.push(`${name}: ${amount}`);
  }
  return missing;
}

export function buildFollowUpPrompt({ quote, totals, settings, offerUrl }) {
  return `${voice(settings.profile)}

Write a short, polite follow up to a client who has not replied to an offer sent a few days ago. ${ADDRESS_RULE}
No pressure. Ask if they have questions and mention the offer is valid for ${settings.validityDays} days.

${offerFacts({ quote, totals, settings, offerUrl })}

Reply only with the message text.`;
}

const clientDescription = (quote, settings) => {
  const type = settings.clientTypes.find((c) => c.id === quote.clientTypeId);
  return `${quote.client.company || quote.client.name || 'the client'} (${type?.labelEn ?? 'small business'})`;
};

/** "What you gain": the value of human work, for clients who think AI will do it for free. */
export function buildValuePrompt({ quote, settings }) {
  const services = quote.sections.flatMap((s) => s.items ?? []).map((i) => i.name).filter(Boolean);
  return `${voice(settings.profile)}

Write a short "What you gain" section for an offer to ${clientDescription(quote, settings)}. ${ADDRESS_RULE}
Services in the offer: ${services.join(', ') || '(none yet)'}.
Give 3 to 5 points, each one short sentence, about what this client gains from working with a person rather than generating the work alone:
fit to their brand, customers and goals, strategy and judgement, responsibility for the result, revisions, files ready to use, support after delivery.
Mention AI tools at most once and respectfully: they can help, but they do not know this business, do not take responsibility and do not support it afterwards.
Never promise numbers, percentages, sales or rankings, and never guarantee results. Do not invent facts about the client; use only the enquiry below.
Title: 2 or 3 words, no final full stop.

Client enquiry:
${quote.sourceMessage || '(none)'}

Reply only with JSON, no other text, matching:
{ "title": "", "points": ["", "", ""] }`;
}

export function parseValue(raw) {
  if (raw === null || typeof raw !== 'object' || typeof raw.title !== 'string') return null;
  const points = strings(raw.points).map(clean).slice(0, 5);
  if (points.length < 3) return null;
  return { id: newId(), type: 'value', eyebrow: '', title: cleanTitle(raw.title), intro: '', note: '', points };
}
