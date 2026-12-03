// Code written with help from Claude (Anthropic)
// Starting points for creative freelancers. Prices stay empty: every user enters their own.
import { newId, itemFromService } from './quote.js';

const svc = (id, namePl, nameEn, descPl, descEn, unit, category, applyMultiplier = true) => ({
  id, namePl, nameEn, descPl, descEn, bulletsPl: [], bulletsEn: [], market: null,
  price: null, priceFrom: false, unit, category, applyMultiplier,
});

export const PROFESSIONS = [
  {
    id: 'graphic', labelPl: 'Grafik i projektant', labelEn: 'Graphic designer',
    services: [
      svc('logo', 'Logo', 'Logo', 'Projekt logo z plikami do druku i internetu.', 'Logo design with files for print and web.', 'item', 'branding'),
      svc('brand-guide', 'Mini księga marki', 'Brand guide', 'Kolory, fonty i zasady użycia logo w jednym pliku.', 'Colours, fonts and logo rules in one file.', 'item', 'branding'),
      svc('business-card', 'Wizytówka', 'Business card', 'Projekt dwustronnej wizytówki z plikiem do druku.', 'Double sided business card with a print ready file.', 'item', 'print'),
      svc('flyer', 'Ulotka', 'Flyer', 'Projekt ulotki z plikiem do druku.', 'Flyer design with a print ready file.', 'item', 'print'),
      svc('poster', 'Plakat', 'Poster', 'Projekt plakatu w wybranym formacie.', 'Poster design in the chosen size.', 'item', 'print'),
      svc('social-templates', 'Szablony postów', 'Social media templates', 'Edytowalne szablony postów w stylu marki.', 'Editable post templates in the brand style.', 'item', 'social'),
    ],
  },
  {
    id: 'web', labelPl: 'Projektant stron', labelEn: 'Web designer',
    services: [
      svc('website-page', 'Strona internetowa, podstrona', 'Website page', 'Projekt i wykonanie jednej podstrony.', 'Design and build of one page.', 'page', 'website'),
      svc('landing-page', 'Landing page', 'Landing page', 'Jedna strona sprzedażowa z formularzem.', 'One sales page with a contact form.', 'item', 'website'),
      svc('online-shop', 'Sklep internetowy', 'Online shop', 'Sklep z produktami, koszykiem i płatnościami.', 'Shop with products, basket and payments.', 'item', 'website'),
      svc('seo-basic', 'Podstawowe SEO', 'Basic SEO', 'Tytuły, opisy i szybkość strony pod wyszukiwarki.', 'Titles, descriptions and speed for search engines.', 'item', 'website'),
      svc('care', 'Opieka nad stroną', 'Website care', 'Aktualizacje, drobne zmiany i kontrola działania strony.', 'Updates, small changes and regular checks of your website.', 'month', 'care', false),
    ],
  },
  {
    id: 'photo', labelPl: 'Fotograf', labelEn: 'Photographer',
    services: [
      svc('photo-session', 'Sesja zdjęciowa', 'Photo session', 'Sesja z wyborem i obróbką zdjęć.', 'Shoot with selected and edited photos.', 'item', 'other'),
      svc('product-photos', 'Zdjęcia produktowe', 'Product photos', 'Zdjęcia produktów na tle lub w aranżacji.', 'Product photos on a plain background or styled.', 'item', 'other'),
      svc('event-photos', 'Reportaż z wydarzenia', 'Event coverage', 'Zdjęcia z wydarzenia z obróbką.', 'Edited photos from an event.', 'item', 'other'),
      svc('extra-edits', 'Dodatkowe zdjęcia w obróbce', 'Extra edited photos', 'Kolejne zdjęcia ponad pakiet.', 'Additional photos beyond the package.', 'item', 'other', false),
      svc('photo-licence', 'Licencja na użycie komercyjne', 'Commercial licence', 'Prawo do użycia zdjęć w reklamie i na stronie.', 'Right to use the photos in advertising and online.', 'item', 'other'),
    ],
  },
  {
    id: 'social', labelPl: 'Social media manager', labelEn: 'Social media manager',
    services: [
      svc('social-start', 'Pakiet Start', 'Start package', '8 postów miesięcznie, opisy i hashtagi.', '8 posts a month with captions and hashtags.', 'month', 'social', false),
      svc('social-growth', 'Pakiet Wzrost', 'Growth package', '12 postów miesięcznie, stories i krótki raport.', '12 posts a month, stories and a short report.', 'month', 'social', false),
      svc('social-premium', 'Pakiet Premium', 'Premium package', '16 postów miesięcznie, reels i prowadzenie reklam.', '16 posts a month, reels and ad management.', 'month', 'social', false),
      svc('post', 'Post w social media', 'Social media post', 'Grafika, opis i hashtagi gotowe do publikacji.', 'Graphic, caption and hashtags ready to publish.', 'item', 'social', false),
      svc('reel', 'Reels', 'Reel', 'Krótkie wideo z montażem i napisami.', 'Short edited video with captions.', 'item', 'social', false),
      svc('profile-setup', 'Uporządkowanie profili', 'Profile setup', 'Bio, wyróżnione relacje i spójny wygląd profili.', 'Bio, highlights and a consistent look across profiles.', 'item', 'social'),
    ],
  },
  {
    id: 'copy', labelPl: 'Copywriter', labelEn: 'Copywriter',
    services: [
      svc('website-copy', 'Teksty na stronę', 'Website copy', 'Tekst jednej podstrony z nagłówkami i wezwaniem do działania.', 'Copy for one page with headings and a call to action.', 'page', 'other'),
      svc('blog-article', 'Artykuł blogowy', 'Blog article', 'Artykuł z myślą o czytelnikach i wyszukiwarkach.', 'Article written for readers and search engines.', 'item', 'other'),
      svc('product-descriptions', 'Opisy produktów', 'Product descriptions', 'Krótkie opisy produktów do sklepu.', 'Short product descriptions for a shop.', 'item', 'other'),
      svc('newsletter', 'Newsletter', 'Newsletter', 'Regularne wiadomości do klientów.', 'Regular emails to customers.', 'month', 'other', false),
      svc('captions', 'Opisy do postów', 'Post captions', 'Opisy i hashtagi do postów w social media.', 'Captions and hashtags for social media posts.', 'item', 'social', false),
    ],
  },
  {
    id: 'video', labelPl: 'Twórca wideo', labelEn: 'Video creator',
    services: [
      svc('promo-video', 'Film promocyjny', 'Promo video', 'Film o firmie z nagraniem i montażem.', 'Company video with filming and editing.', 'item', 'other'),
      svc('reel-video', 'Reels lub TikTok', 'Reel or TikTok', 'Krótkie pionowe wideo z napisami.', 'Short vertical video with captions.', 'item', 'social', false),
      svc('event-video', 'Wideo z wydarzenia', 'Event video', 'Relacja z wydarzenia w formie krótkiego filmu.', 'Short film from an event.', 'item', 'other'),
      svc('subtitles', 'Napisy', 'Subtitles', 'Napisy do filmu w jednym języku.', 'Subtitles in one language.', 'item', 'other', false),
      svc('video-licence', 'Licencja na użycie komercyjne', 'Commercial licence', 'Prawo do użycia filmu w reklamie.', 'Right to use the video in advertising.', 'item', 'other'),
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

const valueTitle = (lang) => (lang === 'en' ? 'What you gain' : 'Co zyskujecie');

/** A ready offer layout for "Start from scratch", shaped by the profession. */
export function starterSections(settings, lang) {
  const services = settings.priceList;
  const base = { eyebrow: '', title: '', intro: '', note: '' };
  const chosen = chosenProfessions(settings);
  const first = [];
  const packages = ['social-start', 'social-growth', 'social-premium'].map((id) => services.find((s) => s.id === id)).filter(Boolean);
  if (chosen.includes('social') && packages.length === 3) {
    const items = packages.map((s) => itemFromService(s, lang));
    first.push({ id: newId(), type: 'options', ...base, recommendedId: items[1].id, items });
  }
  // One leading service from each other chosen profession, or the first two services when none is chosen.
  const leads = PROFESSIONS.filter((p) => chosen.includes(p.id) && p.id !== 'social')
    .map((p) => services.find((s) => p.services.some((x) => x.id === s.id)))
    .filter(Boolean);
  const picked = (leads.length ? leads : (chosen.length ? [] : services.slice(0, 2))).slice(0, 3);
  if (picked.length || !first.length) {
    first.push({ id: newId(), type: 'services', ...base, items: (picked.length ? picked : services.slice(0, 2)).map((s) => itemFromService(s, lang)) });
  }
  return [
    ...first,
    { id: newId(), type: 'value', ...base, title: valueTitle(lang), points: [] },
    { id: newId(), type: 'info', included: '', files: '', time: '' },
  ];
}
