// Code written with help from Claude (Anthropic)
// Colour themes for the whole app and the PDF: a dark colour and an accent.
import { textOn } from './pdf/theme.js';

export const THEMES = [
  { id: 'brown-navy', namePl: 'Brąz i granat', nameEn: 'Brown and navy', dark: '#2B211D', accent: '#1F3A5F' },
  { id: 'graphite-teal', namePl: 'Grafit i turkus', nameEn: 'Graphite and teal', dark: '#1F2933', accent: '#2B7A72' },
  { id: 'olive', namePl: 'Oliwka', nameEn: 'Olive', dark: '#2C3024', accent: '#5F7233' },
  { id: 'burgundy', namePl: 'Bordo', nameEn: 'Burgundy', dark: '#2A1E22', accent: '#8C2F45' },
  { id: 'black-gold', namePl: 'Czerń i złoto', nameEn: 'Black and gold', dark: '#161616', accent: '#9C7A34' },
  { id: 'sage', namePl: 'Szałwia', nameEn: 'Sage', dark: '#263029', accent: '#5E7D63' },
];

const HEX = /^#[0-9a-f]{6}$/i;
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

/** Blends colour a towards colour b by t (0 keeps a, 1 gives b). */
export function mix(a, b, t) {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/** CSS variables the stylesheet reads; empty when the profile colours are not valid. */
export function uiThemeVars(profile) {
  if (!HEX.test(profile.dark ?? '') || !HEX.test(profile.accent ?? '')) return {};
  return {
    '--theme-dark': profile.dark,
    '--theme-accent': profile.accent,
    '--theme-accent-ink': textOn(profile.accent),
    '--theme-accent-dark': mix(profile.accent, '#FFFFFF', 0.45),
    '--theme-accent-soft': mix(profile.accent, '#FFFFFF', 0.88),
  };
}
