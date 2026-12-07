// Code written with help from Claude (Anthropic)
// The client message buttons: Write message, Shorter, Longer, Warmer and Original.
// Without Claude the template is rebuilt from a style; with Claude the current text is rewritten.
// Both ways keep every service and price, and the user can always go back to the first message.
import { fallbackMessage, ORIGINAL_STYLE } from './templates.js';
import { buildMessagePrompt, buildRewritePrompt, insertLink, missingOfferFacts } from './claude.js';
import { stripDashes } from './text.js';

/** Template mode: Shorter and Longer move one step in length, Warmer turns the warm tone on. */
export function nextStyle(style, action) {
  const steps = ['short', 'normal', 'long'];
  const at = steps.indexOf(style?.length ?? 'normal');
  const current = { ...ORIGINAL_STYLE, ...style };
  if (action === 'shorter') return { ...current, length: steps[Math.max(0, at - 1)] };
  if (action === 'longer') return { ...current, length: steps[Math.min(steps.length - 1, at + 1)] };
  if (action === 'warmer') return { ...current, warm: true };
  return { ...ORIGINAL_STYLE };
}

function pricesChanged(missing) {
  return Object.assign(new Error(`Claude changed or left out: ${missing.join(', ')}`), { code: 'prices_changed', missing });
}

/**
 * Returns { message, style, original } for one button press. `action` is write, shorter, longer, warmer or original.
 * With `sample` (Claude) a reply that drops or changes a price is refused with the code "prices_changed".
 */
export async function adjustMessage({ action, quote, totals, settings, offerUrl, sample, onText }) {
  const args = { quote, totals, settings, offerUrl };
  const templateOriginal = () => fallbackMessage({ ...args, style: ORIGINAL_STYLE });

  if (action === 'original') {
    // Without Claude the original is rebuilt, so it always shows the current prices.
    const original = sample && quote.messageOriginal ? quote.messageOriginal : templateOriginal();
    return { message: original, style: { ...ORIGINAL_STYLE }, original };
  }

  if (!sample) {
    const style = action === 'write' ? { ...ORIGINAL_STYLE } : nextStyle(quote.messageStyle, action);
    return { message: fallbackMessage({ ...args, style }), style, original: templateOriginal() };
  }

  const fresh = action === 'write' || !quote.message;
  const prompt = fresh
    ? buildMessagePrompt({ ...args, tone: action === 'write' ? 'default' : action })
    : buildRewritePrompt({ ...args, message: quote.message, action });
  const { text, truncated } = await sample(prompt, { cache: false, onText });
  const message = insertLink(stripDashes(text), offerUrl);
  const missing = missingOfferFacts(message, quote, totals);
  if (missing.length) throw pricesChanged(missing);
  return { message, style: null, original: fresh ? message : quote.messageOriginal || message, truncated };
}
