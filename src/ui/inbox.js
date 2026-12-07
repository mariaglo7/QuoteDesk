// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';
import { h, claudeErrorText } from './dom.js';
import { buildExtractPrompt, parseExtraction } from '../claude.js';
import { newId, newQuote } from '../quote.js';
import { starterSections } from '../professions.js';
import { toISODate } from '../text.js';

const infoSection = () => ({ id: newId(), type: 'info', included: '', files: '', time: '' });

function quoteFromExtraction(extraction, message) {
  return {
    ...newQuote(),
    client: { name: extraction.name, company: extraction.company, email: '' },
    clientTypeId: extraction.clientTypeId,
    rush: extraction.rush, deadline: extraction.deadline, budget: extraction.budget,
    sections: extraction.sections.length ? [...extraction.sections, infoSection()] : [],
    sourceMessage: message, missing: extraction.missing, highlights: extraction.highlights,
  };
}

export function renderInbox(root, ctx) {
  const fromScratch = () => {
    const quote = newQuote();
    quote.sections = starterSections(ctx.settings);
    return quote;
  };
  const { sample, settings, navigate } = ctx;
  const box = h('textarea', { id: 'client-message', rows: 10, value: ctx.inboxDraft, onInput: (e) => { ctx.inboxDraft = e.target.value; }, placeholder: t('Hi! I am opening a bakery in Aberdeen and need a logo and a simple website…') });
  const error = h('p', { class: 'error', role: 'alert' });

  async function read(button) {
    const message = box.value.trim();
    if (!message) {
      error.textContent = t('Paste the client message first.');
      return;
    }
    if (!sample) {
      navigate('desk', { ...newQuote(), sourceMessage: message });
      return;
    }
    const token = ctx.navToken;
    button.disabled = true;
    button.textContent = t('Reading the message…');
    error.textContent = '';
    try {
      const raw = await sample.json(buildExtractPrompt(message, settings, toISODate(new Date())));
      const quote = quoteFromExtraction(parseExtraction(raw, settings, toISODate(new Date())), message);
      await ctx.store.saveQuote(quote);
      ctx.inboxDraft = '';
      if (ctx.navToken !== token) {
        ctx.toast(t('The offer is waiting in your offers list.'));
        return;
      }
      ctx.autoCopy = quote.sections.length > 0;
      navigate('desk', quote);
    } catch (e) {
      if (e?.code === 'rate_limited') {
        error.textContent = claudeErrorText(e);
        button.disabled = false;
        button.textContent = t('Read message');
        return;
      }
      ctx.toast(claudeErrorText(e));
      if (ctx.navToken === token) navigate('desk', { ...newQuote(), sourceMessage: message });
    }
  }

  const readButton = h('button', { class: 'btn primary', onClick: (e) => read(e.currentTarget) }, t('Read message'));
  root.append(h('div', { class: 'page narrow' },
    h('h1', {}, t('Paste the client message')),
    h('p', { class: 'muted' }, t('An email, an Instagram DM or a call note. Claude finds what the client needs and you check the prices.')),
    // Found in the user test (P1): the small note under the buttons was missed, so without a key it now sits above the message.
    sample ? '' : h('p', { class: 'banner no-key', role: 'note' },
      t('No API key yet, so Claude cannot read the message. Use Start from scratch to build the offer by hand, or add your key in '),
      h('button', { class: 'btn link', onClick: () => navigate('settings') }, t('Settings')), '.'),
    box,
    error,
    h('div', { class: 'row' }, readButton, h('button', { class: 'btn', onClick: () => navigate('desk', fromScratch()) }, t('Start from scratch'))),
  ));
}
