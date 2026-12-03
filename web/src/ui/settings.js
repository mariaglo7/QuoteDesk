// Code written with help from Claude (Anthropic)
import { t, uiLang } from '../i18n.js';
import { h, field, textInput, textArea, numberInput, linesArea, copyText, debounce } from './dom.js';
import { newId } from '../quote.js';
import { setCurrency, toISODate, formatMoney } from '../text.js';
import { makeBackup, readBackup } from '../backup.js';
import { readStoredKey } from '../ai.js';
import { PROFESSIONS, applyProfessions, chosenProfessions } from '../professions.js';
import { THEMES } from '../themes.js';

const UNITS = [['item', 'sztuka'], ['page', 'podstrona'], ['month', 'miesiąc']];
const CATEGORIES = [['branding', 'Branding'], ['print', 'Druk'], ['website', 'Strona'], ['social', 'Social media'], ['care', 'Opieka'], ['other', 'Inne']];

function select(obj, key, options, onChange) {
  return h('select', { onChange: (e) => { obj[key] = e.target.value; onChange(); } },
    options.map(([value, label]) => h('option', { value, selected: obj[key] === value }, t(label))));
}

function checkbox(obj, key, label, onChange) {
  return h('label', { class: 'c' }, h('input', { type: 'checkbox', checked: Boolean(obj[key]), onChange: (e) => { obj[key] = e.target.checked; onChange(); } }), label);
}

function marketEditor(service, onChange) {
  service.market ??= { min: null, max: null, source: '', date: '' };
  const m = service.market;
  return h('div', { class: 'stack' },
    h('p', { class: 'small muted' }, t('Zakres rynkowy z Twojego researchu. Aplikacja pokaże, gdzie wypada Twoja cena.')),
    h('div', { class: 'grid2' },
      field(t('Rynek od'), numberInput(m, 'min', onChange)),
      field(t('Rynek do'), numberInput(m, 'max', onChange)),
      field(t('Źródło'), textInput(m, 'source', onChange, { placeholder: t('np. cenniki 5 studiów z Aberdeen') })),
      field(t('Data sprawdzenia'), textInput(m, 'date', onChange, { placeholder: '2026-11' })),
    ));
}

function serviceEditor(service, onChange, remove) {
  return h('details', {},
    h('summary', {}, `${(uiLang() === 'en' ? service.nameEn : service.namePl) || t('Nowa usługa')}, ${service.price ? formatMoney(service.price) : t('bez ceny')}`),
    h('div', { class: 'inner' },
      h('div', { class: 'grid2' },
        field(t('Nazwa PL'), textInput(service, 'namePl', onChange)),
        field(t('Nazwa EN'), textInput(service, 'nameEn', onChange)),
        field(t('Cena bazowa'), numberInput(service, 'price', onChange)),
        field(t('Jednostka'), select(service, 'unit', UNITS, onChange)),
        field(t('Kategoria'), select(service, 'category', CATEGORIES, onChange)),
      ),
      h('div', { class: 'row' }, checkbox(service, 'applyMultiplier', t('Podlega mnożnikowi i ekspresowi'), onChange), checkbox(service, 'priceFrom', t('Cena „od”'), onChange)),
      h('div', { class: 'grid2' },
        field(t('Opis PL'), textArea(service, 'descPl', onChange)),
        field(t('Opis EN'), textArea(service, 'descEn', onChange)),
        field(t('Punkty PL, jeden w linii'), linesArea(service, 'bulletsPl', onChange)),
        field(t('Punkty EN, jeden w linii'), linesArea(service, 'bulletsEn', onChange)),
      ),
      marketEditor(service, onChange),
      h('div', { class: 'row end' }, h('button', { class: 'btn small', onClick: remove }, t('Usuń usługę'))),
    ));
}

function termsEditor(settings, lang, onChange) {
  return settings.terms[lang].map((term) => field(`${lang.toUpperCase()}: ${term.bold}`, textArea(term, 'text', onChange)));
}

export function renderSettings(root, ctx) {
  const { settings, store, toast } = ctx;
  const page = h('div', { class: 'page narrow' });
  root.append(page);
  const status = h('span', { class: 'small muted' });

  async function toPng(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => { canvas.toBlob(resolve, 'image/png'); });
  }

  async function save() {
    try {
      await store.saveSettings(settings);
      status.textContent = t('Zapisano');
      ctx.refreshBanners();
    } catch {
      status.textContent = t('Nie udało się zapisać. Spróbuj ponownie.');
    }
  }

  const autosave = debounce(save, 800);
  const changed = () => {
    status.textContent = t('Zapisuję…');
    autosave();
  };
  ctx.leave = () => autosave.flush();

  async function logoInput(key, label) {
    const preview = h('img', { alt: '', style: 'max-height:48px;max-width:180px;display:block;background:var(--surface);padding:4px;border-radius:6px' });
    const url = await store.coverDataUrl(settings.profile[key]);
    if (url) preview.src = url; else preview.hidden = true;
    const upload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        settings.profile[key] = await store.uploadCover(await toPng(file));
        changed();
        draw();
      } catch {
        toast(t('Nie udało się dodać grafiki.'));
      }
    };
    return field(label, h('div', { class: 'stack' }, preview,
      h('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml', onChange: upload }),
      settings.profile[key] ? h('div', {}, h('button', { class: 'btn small', onClick: () => { settings.profile[key] = null; changed(); draw(); } }, t('Usuń logo'))) : ''));
  }

  function professionCard() {
    const en = uiLang() === 'en';
    const chosen = chosenProfessions(settings);
    const toggle = (id) => {
      const next = chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id];
      Object.assign(settings, applyProfessions(settings, next));
      if (!next.length) delete settings.professions;
      changed();
      draw();
      if (next.length > chosen.length) toast(t('Dodano przykładowe usługi. Wpisz swoje ceny.'));
    };
    return h('section', { class: 'card' },
      h('h2', {}, t('Twoje zawody')),
      h('p', { class: 'small muted' }, t('Zaznacz wszystko, czym się zajmujesz. Usługi z zaznaczonych zawodów łączą się w jeden cennik. Ceny, które już wpisałaś lub wpisałeś, zostają.')),
      h('div', { class: 'chips', role: 'group', 'aria-label': t('Twoje zawody') }, PROFESSIONS.map((p) => h('button', {
        class: `chip ${chosen.includes(p.id) ? 'on' : ''}`, 'aria-pressed': String(chosen.includes(p.id)), onClick: () => toggle(p.id),
      }, en ? p.labelEn : p.labelPl))));
  }

  function themePicker(p) {
    const en = uiLang() === 'en';
    return h('div', { class: 'stack', style: 'grid-column:1/-1' },
      h('span', { class: 'small muted' }, t('Motyw kolorów aplikacji i PDF')),
      h('div', { class: 'themes' }, THEMES.map((theme) => h('button', {
        class: `theme ${p.dark === theme.dark && p.accent === theme.accent ? 'on' : ''}`,
        'aria-label': en ? theme.nameEn : theme.namePl,
        onClick: () => { p.dark = theme.dark; p.accent = theme.accent; ctx.applyTheme(); changed(); draw(); },
      }, h('span', { class: 'swatch', style: `background:linear-gradient(135deg, ${theme.dark} 50%, ${theme.accent} 50%)` }), en ? theme.nameEn : theme.namePl))));
  }

  function profileCard(logos) {
    const p = settings.profile;
    const colour = (key, label) => field(label, h('input', { type: 'color', value: p[key], onInput: (e) => { p[key] = e.target.value.toUpperCase(); ctx.applyTheme(); changed(); } }));
    return h('section', { class: 'card' },
      h('h2', {}, t('Profil firmy')),
      h('p', { class: 'small muted' }, t('Te dane pojawiają się w PDF, w wiadomościach i w podpisie.')),
      h('div', { class: 'grid2' },
        field(t('Nazwa firmy'), textInput(p, 'businessName', changed)),
        field(t('Imię i nazwisko'), textInput(p, 'ownerName', changed)),
        field(t('E-mail'), textInput(p, 'email', changed, { type: 'email' })),
        field(t('Strona www'), textInput(p, 'website', changed)),
        field(t('Waluta'), h('select', { onChange: (e) => { p.currency = e.target.value; setCurrency(p.currency); changed(); } },
          [['GBP', 'GBP'], ['EUR', 'EUR'], ['PLN', 'PLN']].map(([v, l]) => h('option', { value: v, selected: p.currency === v }, l)))),
        field(t('Rundy poprawek w cenie'), numberInput(p, 'includedRounds', changed, { min: '0', step: '1' })),
        themePicker(p),
        colour('dark', t('Kolor ciemny w PDF')),
        colour('accent', t('Kolor akcentu w PDF')),
        logos,
      ),
    );
  }

  function aiCard() {
    if (ctx.isArtifact) return '';
    const key = h('input', { type: 'password', autocomplete: 'off', value: readStoredKey(), placeholder: 'sk-ant-…', 'aria-label': t('Klucz API Anthropic') });
    return h('section', { class: 'card' },
      h('h2', {}, t('Claude')),
      h('p', { class: 'small muted' }, t('Wklej własny klucz API z console.anthropic.com. Klucz zostaje tylko w tej przeglądarce i nie trafia do kopii zapasowej. Koszt zapytań płacisz na swoim koncie Anthropic. Wiadomości klientów są wysyłane do Anthropic, więc usuń z nich dane wrażliwe.')),
      field(t('Klucz API Anthropic'), key),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onClick: () => { ctx.setApiKey(key.value.trim()); toast(t('Zapisano klucz')); } }, t('Zapisz klucz')),
        h('button', { class: 'btn', onClick: () => { key.value = ''; ctx.setApiKey(''); toast(t('Usunięto klucz')); } }, t('Usuń klucz')),
      ));
  }

  function backupCard() {
    const note = h('p', { class: 'small muted' });
    const exportData = async () => {
      const filename = `quotedesk_backup_${toISODate(new Date()).replaceAll('-', '')}.json`;
      const text = makeBackup(settings, await store.listQuotes(), new Date());
      if (ctx.downloads) {
        await ctx.downloads.save({ filename, data: text }).catch(() => {});
        return;
      }
      const link = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: filename });
      link.click();
      URL.revokeObjectURL(link.href);
    };
    const importData = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      let backup;
      try {
        backup = readBackup(await file.text());
      } catch {
        note.textContent = t('To nie jest kopia zapasowa QuoteDesk.');
        return;
      }
      note.replaceChildren(t('Kopia zawiera ofert: {n}. Wczytanie zastąpi Twoje ustawienia.', { n: backup.quotes.length }), ' ',
        h('button', {
          class: 'btn small primary',
          onClick: async () => {
            Object.assign(settings, backup.settings, { linkSecret: settings.linkSecret });
            await store.saveSettings(settings);
            for (const quote of backup.quotes) await store.saveQuote(quote);
            setCurrency(settings.profile.currency);
            toast(t('Wczytano kopię zapasową'));
            ctx.refreshBanners();
            draw();
          },
        }, t('Wczytaj i zastąp')));
    };
    return h('section', { class: 'card' },
      h('h2', {}, t('Kopia zapasowa')),
      h('p', { class: 'small muted' }, t('Zapisz kopię ustawień i ofert w pliku. Bez klucza API i bez klucza do linków.')),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onClick: exportData }, t('Pobierz kopię zapasową')),
        field(t('Wczytaj kopię'), h('input', { type: 'file', accept: 'application/json,.json', onChange: importData })),
      ),
      note);
  }

  async function draw() {
    const logos = [await logoInput('logoLight', t('Logo na jasne tło')), await logoInput('logoDark', t('Logo na ciemne tło (opcjonalnie)'))];
    const secret = h('input', { readOnly: true, value: settings.linkSecret });
    page.replaceChildren(
      h('h1', {}, t('Ustawienia')),
      professionCard(),
      profileCard(logos),
      h('section', { class: 'card' },
        h('h2', {}, t('Cennik')),
        h('p', { class: 'small muted' }, t('Wpisz kwoty po obniżce. Opisy i punkty są opcjonalne, Claude je napisze przy ofercie.')),
        settings.priceList.map((service, i) => serviceEditor(service, changed, () => { settings.priceList.splice(i, 1); changed(); draw(); })),
        h('div', {}, h('button', {
          class: 'btn',
          onClick: () => {
            settings.priceList.push({ id: newId(), namePl: '', nameEn: '', descPl: '', descEn: '', bulletsPl: [], bulletsEn: [], price: null, priceFrom: false, unit: 'item', category: 'other', applyMultiplier: true, market: null });
            changed();
            draw();
            page.querySelectorAll('details')[settings.priceList.length - 1].open = true;
          },
        }, t('Dodaj usługę'))),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Mnożniki i zasady')),
        h('div', { class: 'grid2' },
          settings.clientTypes.map((c) => field(uiLang() === 'en' ? c.labelEn : c.labelPl, numberInput(c, 'multiplier', changed))),
          field(t('Ekspres (0.25 to +25%)'), numberInput(settings, 'rushRate', changed)),
          field(t('Dodatkowa runda poprawek'), numberInput(settings, 'extraRoundPrice', changed)),
          field(t('Rabat pakietowy (0.1 to 10%)'), numberInput(settings, 'bundleDiscount', changed)),
        ),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Teksty oferty')),
        h('p', { class: 'small muted' }, t('W tekście poprawek {extraRound} zamienia się na kwotę z ustawień.')),
        termsEditor(settings, 'pl', changed), termsEditor(settings, 'en', changed),
        h('div', { class: 'grid2' },
          field(t('W cenie PL'), textArea(settings.infoCards.pl, 'included', changed)), field(t('W cenie EN'), textArea(settings.infoCards.en, 'included', changed)),
          field(t('Pliki PL'), textArea(settings.infoCards.pl, 'files', changed)), field(t('Pliki EN'), textArea(settings.infoCards.en, 'files', changed)),
          field(t('Instrukcja Hostingera PL, krok w linii'), textArea(settings, 'hostingerPl', changed)), field(t('Instrukcja Hostingera EN, krok w linii'), textArea(settings, 'hostingerEn', changed)),
        ),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Link do oferty')),
        field(t('Adres strony z ofertami (puste wyłącza linki)'), textInput(settings, 'offerBaseUrl', changed, { placeholder: 'https://twojastrona.pl/oferta/' })),
        field(t('Klucz do podpisywania linków, wklej go do config.php na serwerze'), secret),
        h('div', {}, h('button', { class: 'btn', onClick: () => copyText(settings.linkSecret, secret, toast) }, t('Kopiuj klucz'))),
      ),
      aiCard(),
      backupCard(),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onClick: () => autosave.flush() ?? save() }, t('Zapisz ustawienia')), status),
    );
  }
  draw();
}
