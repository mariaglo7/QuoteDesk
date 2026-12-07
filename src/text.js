// Code written with help from Claude (Anthropic)

/** House rule: no em dash, en dash or spaced hyphen in any text. */
export function stripDashes(s) {
  return String(s)
    .replace(/^[ \t]*[—–-][ \t]+/gm, '')
    .replace(/^[ \t]*[—–][ \t]*/gm, '')
    .replace(/[ \t]*[—–][ \t]*/g, ', ')
    .replace(/[ \t]+-[ \t]+/g, ', ')
    .replace(/,[ \t]*,/g, ',')
    .replace(/[ \t]{2,}/g, ' ');
}

export function slugify(s) {
  return String(s)
    .replace(/[\u0141\u0142]/g, 'l') // L with stroke has no NFD form
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function toISODate(d) {
  return d.toISOString().slice(0, 10);
}

export function addDays(isoDate, n) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return toISODate(d);
}

export function offerFileName(company, date) {
  const stamp = toISODate(date).replaceAll('-', '');
  return `${slugify(company) || 'client'}_offer_${stamp}.pdf`;
}

let currentCurrency = 'GBP';

/** The profile currency; set once per render or when Settings change. */
export function setCurrency(currency) {
  currentCurrency = currency || 'GBP';
}

export function formatMoney(n, currency = currentCurrency) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: 0, minimumFractionDigits: 0 })
    .format(Number(n))
    .replace(/[\u00a0\u202f]/g, ' ');
}
