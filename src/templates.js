// Code written with help from Claude (Anthropic)
// Fixed messages used when Claude is not available. Always in English.
import { stripDashes, formatMoney } from './text.js';
import { offerLines, offerItems } from './quote.js';
import { signatureFrom } from './profile.js';

const firstName = (quote) => quote.client.name.trim().split(/\s+/)[0] ?? '';

function greeting(quote) {
  const name = firstName(quote);
  return name ? `Hi ${name},` : 'Hi,';
}

function paragraphs(parts) {
  return stripDashes(parts.filter(Boolean).join('\n\n'));
}

/** The plain template, before any button. Shorter and Longer move the length, Warmer changes the tone. */
export const ORIGINAL_STYLE = Object.freeze({ length: 'normal', warm: false });

const percent = (rate) => `${Math.round((rate ?? 0.5) * 100)}%`;

/** What each service or bundle includes, for the longer message. */
function details(quote, totals) {
  const names = new Map(quote.sections.flatMap((s) => s.items ?? []).map((i) => [i.id, i.name]));
  return offerItems(quote, totals).map(({ name, item, bundle }) => {
    if (bundle) return `${name}: ${bundle.itemIds.map((id) => names.get(id)).filter(Boolean).join(', ')}.`;
    const text = item.description || item.bullets.join(', ');
    return text ? `${name}: ${text.replace(/\.?$/, '.')}` : '';
  }).filter(Boolean).join('\n');
}

export function fallbackMessage({ quote, totals, settings, offerUrl, style = ORIGINAL_STYLE }) {
  const { length, warm } = style;
  const short = length === 'short';
  const long = length === 'long';
  const lines = offerLines(quote, totals).join('\n');
  const value = quote.sections.find((s) => s.type === 'value');
  const gains = !short && value?.points.length ? `${value.title}:\n${value.points.join('\n')}` : '';
  const rounds = settings.profile.includedRounds;
  const deposit = percent(settings.depositRate);
  const name = firstName(quote);
  const hello = warm ? `Hi${name ? ` ${name}` : ''}, I hope you are well!` : greeting(quote);
  const intro = warm
    ? (short ? 'Thank you so much for your enquiry! Here is my offer:' : 'Thank you so much for your enquiry and for thinking of me for this project. I really enjoyed reading about it. Here is my offer:')
    : (short ? 'Thanks for your message. My offer:' : 'Thank you for your message. Here is my offer:');
  const terms = short
    ? `${rounds} rounds of revisions included. I start after a ${deposit} deposit.`
    : `The price includes ${rounds} rounds of revisions${long ? `, each extra round ${formatMoney(settings.extraRoundPrice)}` : ''}. I start after a ${deposit} deposit by bank transfer${long ? ', and the rest is due on handover' : ''}.`;
  const nextSteps = long && [
    'Next steps:',
    '1. Reply to this message to confirm the services you would like.',
    `2. I send you an invoice for the ${deposit} deposit.`,
    '3. Once the deposit is paid, I start work and send you the first version for your feedback.',
  ].join('\n');
  const pdf = short
    ? `PDF attached.${offerUrl ? ` Online: ${offerUrl}` : ''}`
    : `The PDF offer is attached.${offerUrl ? ` You can also see it online: ${offerUrl}` : ''}`;
  const closing = warm && (short
    ? 'It would be a pleasure to work with you!'
    : 'It would be a real pleasure to work with you. If you have any questions or would like to change anything, just let me know, I am always happy to help.');
  return paragraphs([
    hello,
    intro,
    lines,
    long && `What is included:\n${details(quote, totals)}`,
    gains,
    terms,
    totals.hasWebsite && 'Hosting and the domain are bought on your own account and are not included in the website price.',
    quote.missing.join('\n'),
    nextSteps,
    pdf,
    closing,
    signatureFrom(settings.profile),
  ]);
}

export function fallbackFollowUp({ quote, settings, offerUrl }) {
  const link = offerUrl ? `\n${offerUrl}` : '';
  return paragraphs([
    greeting(quote),
    `I just wanted to check if you had a chance to look at my offer and if you have any questions. It is valid for ${settings.validityDays} days.${link}`,
    signatureFrom(settings.profile),
  ]);
}
