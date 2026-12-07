// Code written with help from Claude (Anthropic)
// QuoteDesk is English only. Every interface text still goes through t(), which fills {v} and {n} from vars.

export function t(text, vars = {}) {
  return text.replace(/\{(v|n)\}/g, (_, key) => vars[key] ?? '');
}
