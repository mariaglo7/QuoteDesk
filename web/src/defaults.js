// Code written with help from Claude (Anthropic)
import { newId } from './quote.js';
// Default settings. Every user enters their own prices in Settings.

export const DEFAULT_SETTINGS = {
  clientTypes: [
    { id: 'sole', labelEn: 'Sole trader', multiplier: 1 },
    { id: 'local', labelEn: 'Local business', multiplier: 1.2 },
    { id: 'intermediary', labelEn: 'Intermediary', multiplier: 1.2 },
    { id: 'medium', labelEn: 'Medium company', multiplier: 1.4 },
    { id: 'large', labelEn: 'Large brand', multiplier: 1.6 },
  ],
  profile: {
    businessName: '', ownerName: '', email: '', website: '',
    logoLight: null, logoDark: null,
    dark: '#2B211D', accent: '#1F3A5F', currency: 'GBP', includedRounds: 2,
  },
  rushRate: 0.25,
  extraRoundPrice: 40,
  bundleDiscount: 0.1,
  depositRate: 0.5,
  validityDays: 7,
  followUpDays: 3,
  // Examples for creative freelancers. Prices stay empty: every user enters their own.
  priceList: [
    {
      id: 'logo', nameEn: 'Logo',
      descEn: 'Logo design with files for print and web.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'item', category: 'branding', applyMultiplier: true,
    },
    {
      id: 'post', nameEn: 'Social media post',
      descEn: 'Graphic, caption and hashtags ready to publish.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'item', category: 'social', applyMultiplier: false,
    },
    {
      id: 'social-monthly', nameEn: 'Monthly social media',
      descEn: 'Regular posts and scheduling.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'month', category: 'social', applyMultiplier: false,
    },
    {
      id: 'website-page', nameEn: 'Website page',
      descEn: 'Design and build of one page.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'page', category: 'website', applyMultiplier: true,
    },
    {
      id: 'flyer', nameEn: 'Flyer',
      descEn: 'Flyer design with a print ready file.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'item', category: 'print', applyMultiplier: true,
    },
    {
      id: 'photo-session', nameEn: 'Photo session',
      descEn: 'Shoot with selected and edited photos.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'item', category: 'other', applyMultiplier: true,
    },
    {
      id: 'care', nameEn: 'Website care',
      descEn: 'Updates, small changes and regular checks of your website.',
      bulletsEn: [], market: null,
      price: null, priceFrom: false, unit: 'month', category: 'care', applyMultiplier: false,
    },
  ],
  terms: {
    en: [
      { key: 'payment', bold: 'Payment', text: 'by bank transfer: 50% before we start, 50% on handover, due in 7 days.' },
      { key: 'revisions', bold: 'Revisions', text: ': {rounds} included, each extra round {extraRound}.' },
      { key: 'rights', bold: 'Rights', text: 'to the designs pass to the client after full payment.' },
      { key: 'print', bold: 'Printing', text: 'is ordered by the client from a printer of their choice. I prepare the files to its requirements.' },
      { key: 'hosting', bold: 'Hosting', text: 'and the domain are bought by the client on their own account and are not included in the website price.' },
    ],
  },
  infoCards: {
    en: { included: 'Revision rounds included: {rounds}.', files: 'PDF for sending, print PDF in CMYK with 3 mm bleed, editable files.' },
  },
  hostingerEn: [
    'Go to hostinger.com and choose a hosting plan.',
    'Create an account with your own details and email address.',
    'Choose a domain, the address of your website, and pay for the order.',
    'Let me know when the account is ready. I will explain how to give me access safely.',
  ].join('\n'),
  offerBaseUrl: '',
  linkSecret: '',
};

/** An empty price list entry for "Add service"; the user fills in the name and price. */
export function blankService() {
  return {
    id: newId(), nameEn: '', descEn: '', bulletsEn: [], market: null,
    price: null, priceFrom: false, unit: 'item', category: 'other', applyMultiplier: true,
  };
}
