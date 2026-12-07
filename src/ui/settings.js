// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';
import { h, field, textInput, textArea, numberInput, linesArea, copyText, debounce } from './dom.js';
import { setCurrency, toISODate, formatMoney } from '../text.js';
import { makeBackup, readBackup } from '../backup.js';
import { readStoredKey } from '../ai.js';
import { PROFESSIONS, applyProfessions, chosenProfessions } from '../professions.js';
import { THEMES } from '../themes.js';
import { addService } from './addService.js';
import { saveSettingsNow } from './saveSettings.js';

const UNITS = [['item', 'item'], ['page', 'page'], ['month', 'month']];
const CATEGORIES = [['branding', 'Branding'], ['print', 'Print'], ['website', 'Website'], ['social', 'Social media'], ['care', 'Care'], ['other', 'Other']];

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
    h('p', { class: 'small muted' }, t('Market range from your own research. The app shows where your price sits.')),
    h('div', { class: 'grid2' },
      field(t('Market from'), numberInput(m, 'min', onChange)),
      field(t('Market to'), numberInput(m, 'max', onChange)),
      field(t('Source'), textInput(m, 'source', onChange, { placeholder: t('e.g. price lists of 5 local studios') })),
      field(t('Date checked'), textInput(m, 'date', onChange, { placeholder: '2026-11' })),
    ));
}

function serviceEditor(service, onChange, remove) {
  return h('details', { 'data-service': service.id },
    h('summary', {}, `${service.nameEn || t('New service')}, ${service.price ? formatMoney(service.price) : t('no price')}`),
    h('div', { class: 'inner' },
      h('div', { class: 'grid2' },
        field(t('Name'), textInput(service, 'nameEn', onChange)),
        field(t('Base price'), numberInput(service, 'price', onChange)),
        field(t('Unit'), select(service, 'unit', UNITS, onChange)),
        field(t('Category'), select(service, 'category', CATEGORIES, onChange)),
      ),
      h('div', { class: 'row' }, checkbox(service, 'applyMultiplier', t('Uses the multiplier and rush fee'), onChange), checkbox(service, 'priceFrom', t('"From" price'), onChange)),
      h('div', { class: 'grid2' },
        field(t('Description'), textArea(service, 'descEn', onChange)),
        field(t('Points, one per line'), linesArea(service, 'bulletsEn', onChange)),
      ),
      marketEditor(service, onChange),
      h('div', { class: 'row end' }, h('button', { class: 'btn small', onClick: remove }, t('Remove service'))),
    ));
}

function termsEditor(settings, lang, onChange) {
  return settings.terms[lang].map((term) => field(term.bold, textArea(term, 'text', onChange)));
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

  async function write() {
    await store.saveSettings(settings);
    status.textContent = t('Saved');
    ctx.refreshBanners();
  }

  async function save() {
    try {
      await write();
    } catch {
      status.textContent = t('Saving failed. Try again.');
    }
  }

  const autosave = debounce(save, 800);
  const changed = () => {
    status.textContent = t('Saving…');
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
        toast(t('The image could not be added.'));
      }
    };
    return field(label, h('div', { class: 'stack' }, preview,
      h('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml', onChange: upload }),
      settings.profile[key] ? h('div', {}, h('button', { class: 'btn small', onClick: () => { settings.profile[key] = null; changed(); draw(); } }, t('Remove logo'))) : ''));
  }

  function professionCard() {
    const chosen = chosenProfessions(settings);
    const toggle = (id) => {
      const next = chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id];
      Object.assign(settings, applyProfessions(settings, next));
      if (!next.length) delete settings.professions;
      changed();
      draw();
      if (next.length > chosen.length) toast(t('Example services added. Enter your prices.'));
    };
    return h('section', { class: 'card' },
      h('h2', {}, t('Your professions')),
      h('p', { class: 'small muted' }, t('Select everything you do. Services from the selected professions join one price list. Prices you already entered are kept.')),
      h('div', { class: 'chips', role: 'group', 'aria-label': t('Your professions') }, PROFESSIONS.map((p) => h('button', {
        class: `chip ${chosen.includes(p.id) ? 'on' : ''}`, 'aria-pressed': String(chosen.includes(p.id)), onClick: () => toggle(p.id),
      }, p.labelEn))));
  }

  function themePicker(p) {
    return h('div', { class: 'stack', style: 'grid-column:1/-1' },
      h('span', { class: 'small muted' }, t('Colour theme for the app and PDF')),
      h('div', { class: 'themes' }, THEMES.map((theme) => h('button', {
        class: `theme ${p.dark === theme.dark && p.accent === theme.accent ? 'on' : ''}`,
        'aria-label': theme.nameEn,
        onClick: () => { p.dark = theme.dark; p.accent = theme.accent; ctx.applyTheme(); changed(); draw(); },
      }, h('span', { class: 'swatch', style: `background:linear-gradient(135deg, ${theme.dark} 50%, ${theme.accent} 50%)` }), theme.nameEn))));
  }

  function profileCard(logos) {
    const p = settings.profile;
    const colour = (key, label) => field(label, h('input', { type: 'color', value: p[key], onInput: (e) => { p[key] = e.target.value.toUpperCase(); ctx.applyTheme(); changed(); } }));
    return h('section', { class: 'card' },
      h('h2', {}, t('Business profile')),
      h('p', { class: 'small muted' }, t('These details appear in the PDF, in messages and in your signature.')),
      h('div', { class: 'grid2' },
        field(t('Business name'), textInput(p, 'businessName', changed)),
        field(t('Full name'), textInput(p, 'ownerName', changed)),
        field(t('Email'), textInput(p, 'email', changed, { type: 'email' })),
        field(t('Website'), textInput(p, 'website', changed)),
        field(t('Currency'), h('select', { onChange: (e) => { p.currency = e.target.value; setCurrency(p.currency); changed(); } },
          [['GBP', 'GBP'], ['EUR', 'EUR'], ['PLN', 'PLN']].map(([v, l]) => h('option', { value: v, selected: p.currency === v }, l)))),
        field(t('Revision rounds included'), numberInput(p, 'includedRounds', changed, { min: '0', step: '1' })),
        themePicker(p),
        colour('dark', t('PDF dark colour')),
        colour('accent', t('PDF accent colour')),
        logos,
      ),
    );
  }

  function aiCard() {
    if (ctx.isArtifact) return '';
    const key = h('input', { type: 'password', autocomplete: 'off', value: readStoredKey(), placeholder: 'sk-ant-…', 'aria-label': t('Anthropic API key') });
    return h('section', { class: 'card' },
      h('h2', {}, t('Claude')),
      h('p', { class: 'small muted' }, t('Paste your own API key from console.anthropic.com. The key stays only in this browser and is never included in backups. Requests are billed to your Anthropic account. Client messages are sent to Anthropic, so remove sensitive details first.')),
      field(t('Anthropic API key'), key),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onClick: () => { ctx.setApiKey(key.value.trim()); toast(t('Key saved')); } }, t('Save key')),
        h('button', { class: 'btn', onClick: () => { key.value = ''; ctx.setApiKey(''); toast(t('Key removed')); } }, t('Remove key')),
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
        note.textContent = t('This is not a QuoteDesk backup.');
        return;
      }
      note.replaceChildren(t('The backup holds {n} offers. Loading it replaces your settings.', { n: backup.quotes.length }), ' ',
        h('button', {
          class: 'btn small primary',
          onClick: async () => {
            Object.assign(settings, backup.settings, { linkSecret: settings.linkSecret });
            await store.saveSettings(settings);
            for (const quote of backup.quotes) await store.saveQuote(quote);
            setCurrency(settings.profile.currency);
            toast(t('Backup loaded'));
            ctx.refreshBanners();
            draw();
          },
        }, t('Load and replace')));
    };
    return h('section', { class: 'card' },
      h('h2', {}, t('Backup')),
      h('p', { class: 'small muted' }, t('Save your settings and offers to a file. API key and link key are left out.')),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onClick: exportData }, t('Download backup')),
        field(t('Load backup'), h('input', { type: 'file', accept: 'application/json,.json', onChange: importData })),
      ),
      note);
  }

  async function draw() {
    const logos = [await logoInput('logoLight', t('Logo for light backgrounds')), await logoInput('logoDark', t('Logo for dark backgrounds (optional)'))];
    const secret = h('input', { readOnly: true, value: settings.linkSecret });
    page.replaceChildren(
      h('h1', {}, t('Settings')),
      professionCard(),
      profileCard(logos),
      h('section', { class: 'card' },
        h('h2', {}, t('Price list')),
        h('p', { class: 'small muted' }, t('Enter your current prices. Descriptions and points are optional, Claude writes them for each offer.')),
        settings.priceList.map((service, i) => serviceEditor(service, changed, () => { settings.priceList.splice(i, 1); changed(); draw(); })),
        h('div', {}, h('button', {
          class: 'btn',
          onClick: () => addService(settings, {
            redraw: async () => { changed(); await draw(); },
            editorFor: (id) => page.querySelector(`details[data-service="${id}"]`),
          }),
        }, t('Add service'))),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Multipliers and rules')),
        h('div', { class: 'grid2' },
          settings.clientTypes.map((c) => field(c.labelEn, numberInput(c, 'multiplier', changed))),
          field(t('Rush fee (0.25 is +25%)'), numberInput(settings, 'rushRate', changed)),
          field(t('Extra revision round'), numberInput(settings, 'extraRoundPrice', changed)),
          field(t('Bundle discount (0.1 is 10%)'), numberInput(settings, 'bundleDiscount', changed)),
        ),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Offer texts')),
        h('p', { class: 'small muted' }, t('In the revisions text {extraRound} becomes the amount from Settings.')),
        termsEditor(settings, 'en', changed),
        h('div', { class: 'grid2' },
          field(t('Included'), textArea(settings.infoCards.en, 'included', changed)),
          field(t('Files'), textArea(settings.infoCards.en, 'files', changed)),
          field(t('Hostinger guide, one step per line'), textArea(settings, 'hostingerEn', changed)),
        ),
      ),
      h('section', { class: 'card' },
        h('h2', {}, t('Offer link')),
        field(t('Offer page address (empty turns links off)'), textInput(settings, 'offerBaseUrl', changed, { placeholder: 'https://yourwebsite.com/offer/' })),
        field(t('Link signing key, paste it into config.php on the server'), secret),
        h('div', {}, h('button', { class: 'btn', onClick: () => copyText(settings.linkSecret, secret, toast) }, t('Copy key'))),
      ),
      aiCard(),
      backupCard(),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onClick: () => { autosave.cancel(); return saveSettingsNow({ save: write, toast }); } }, t('Save settings')), status),
    );
  }
  draw();
}
