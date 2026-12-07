// Code written with help from Claude (Anthropic)
// Starting points for creative freelancers. Prices stay empty: every user enters their own.
import { newId, itemFromService } from './quote.js';

const svc = (id, nameEn, descEn, unit, category, applyMultiplier = true) => ({
  id, nameEn, descEn, bulletsEn: [], market: null,
  price: null, priceFrom: false, unit, category, applyMultiplier,
});

export const PROFESSIONS = [
  {
    id: 'graphic', labelEn: 'Graphic designer',
    services: [
      svc('logo', 'Logo', 'Logo design with files for print and web.', 'item', 'branding'),
      svc('brand-guide', 'Brand guide', 'Colours, fonts and logo rules in one file.', 'item', 'branding'),
      svc('business-card', 'Business card', 'Double sided business card with a print ready file.', 'item', 'print'),
      svc('flyer', 'Flyer', 'Flyer design with a print ready file.', 'item', 'print'),
      svc('poster', 'Poster', 'Poster design in the chosen size.', 'item', 'print'),
      svc('social-templates', 'Social media templates', 'Editable post templates in the brand style.', 'item', 'social'),
    ],
  },
  {
    id: 'web', labelEn: 'Web designer',
    services: [
      svc('website-page', 'Website page', 'Design and build of one page.', 'page', 'website'),
      svc('landing-page', 'Landing page', 'One sales page with a contact form.', 'item', 'website'),
      svc('online-shop', 'Online shop', 'Shop with products, basket and payments.', 'item', 'website'),
      svc('seo-basic', 'Basic SEO', 'Titles, descriptions and speed for search engines.', 'item', 'website'),
      svc('care', 'Website care', 'Updates, small changes and regular checks of your website.', 'month', 'care', false),
    ],
  },
  {
    id: 'photo', labelEn: 'Photographer',
    services: [
      svc('photo-session', 'Photo session', 'Shoot with selected and edited photos.', 'item', 'other'),
      svc('product-photos', 'Product photos', 'Product photos on a plain background or styled.', 'item', 'other'),
      svc('event-photos', 'Event coverage', 'Edited photos from an event.', 'item', 'other'),
      svc('extra-edits', 'Extra edited photos', 'Additional photos beyond the package.', 'item', 'other', false),
      svc('photo-licence', 'Commercial licence', 'Right to use the photos in advertising and online.', 'item', 'other'),
    ],
  },
  {
    id: 'social', labelEn: 'Social media manager',
    services: [
      svc('social-start', 'Start package', '8 posts a month with captions and hashtags.', 'month', 'social', false),
      svc('social-growth', 'Growth package', '12 posts a month, stories and a short report.', 'month', 'social', false),
      svc('social-premium', 'Premium package', '16 posts a month, reels and ad management.', 'month', 'social', false),
      svc('post', 'Social media post', 'Graphic, caption and hashtags ready to publish.', 'item', 'social', false),
      svc('reel', 'Reel', 'Short edited video with captions.', 'item', 'social', false),
      svc('profile-setup', 'Profile setup', 'Bio, highlights and a consistent look across profiles.', 'item', 'social'),
    ],
  },
  {
    id: 'copy', labelEn: 'Copywriter',
    services: [
      svc('website-copy', 'Website copy', 'Copy for one page with headings and a call to action.', 'page', 'other'),
      svc('blog-article', 'Blog article', 'Article written for readers and search engines.', 'item', 'other'),
      svc('product-descriptions', 'Product descriptions', 'Short product descriptions for a shop.', 'item', 'other'),
      svc('newsletter', 'Newsletter', 'Regular emails to customers.', 'month', 'other', false),
      svc('captions', 'Post captions', 'Captions and hashtags for social media posts.', 'item', 'social', false),
    ],
  },
  {
    id: 'video', labelEn: 'Video creator',
    services: [
      svc('promo-video', 'Promo video', 'Company video with filming and editing.', 'item', 'other'),
      svc('reel-video', 'Reel or TikTok', 'Short vertical video with captions.', 'item', 'social', false),
      svc('event-video', 'Event video', 'Short film from an event.', 'item', 'other'),
      svc('subtitles', 'Subtitles', 'Subtitles in one language.', 'item', 'other', false),
      svc('video-licence', 'Commercial licence', 'Right to use the video in advertising.', 'item', 'other'),
    ],
  },
];

/** The chosen professions; also reads the older single `profession` setting. */
export function chosenProfessions(settings) {
  if (Array.isArray(settings.professions)) return settings.professions;
  return settings.profession ? [settings.profession] : [];
}

/** Example services of every chosen profession, without duplicates; priced services always stay. */
export function applyProfessions(settings, ids) {
  const chosen = ids.filter((id) => PROFESSIONS.some((p) => p.id === id));
  const priced = settings.priceList.filter((s) => s.price !== null && s.price !== undefined);
  const fresh = [];
  for (const profession of PROFESSIONS.filter((p) => chosen.includes(p.id))) {
    for (const service of profession.services) {
      if (!priced.some((p) => p.id === service.id) && !fresh.some((f) => f.id === service.id)) fresh.push({ ...service });
    }
  }
  const { profession, ...rest } = settings;
  return { ...rest, professions: chosen, priceList: [...priced, ...fresh] };
}

/** A ready offer layout for "Start from scratch", shaped by the profession. */
export function starterSections(settings) {
  const services = settings.priceList;
  const base = { eyebrow: '', title: '', intro: '', note: '' };
  const chosen = chosenProfessions(settings);
  const first = [];
  const packages = ['social-start', 'social-growth', 'social-premium'].map((id) => services.find((s) => s.id === id)).filter(Boolean);
  if (chosen.includes('social') && packages.length === 3) {
    const items = packages.map((s) => itemFromService(s));
    first.push({ id: newId(), type: 'options', ...base, recommendedId: items[1].id, items });
  }
  // One leading service from each other chosen profession, or the first two services when none is chosen.
  const leads = PROFESSIONS.filter((p) => chosen.includes(p.id) && p.id !== 'social')
    .map((p) => services.find((s) => p.services.some((x) => x.id === s.id)))
    .filter(Boolean);
  const picked = (leads.length ? leads : (chosen.length ? [] : services.slice(0, 2))).slice(0, 3);
  if (picked.length || !first.length) {
    first.push({ id: newId(), type: 'services', ...base, items: (picked.length ? picked : services.slice(0, 2)).map((s) => itemFromService(s)) });
  }
  return [
    ...first,
    { id: newId(), type: 'value', ...base, title: 'What you gain', points: [] },
    { id: newId(), type: 'info', included: '', files: '', time: '' },
  ];
}
