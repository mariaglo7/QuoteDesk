// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';
// Editors for the offer sections. onChange refreshes prices, redraw rebuilds the form.
import { h, field, textInput, textArea, numberInput, linesArea } from './dom.js';
import { newId, emptyItem, itemFromService } from '../quote.js';
import { formatMoney } from '../text.js';

const TYPE_LABELS = { options: 'Options', services: 'Services', bundles: 'Bundles', value: 'What you gain', info: 'Included, Files, Timing cards' };

export function newSection(type) {
  const base = { id: newId(), type, eyebrow: '', title: '', intro: '', note: '' };
  if (type === 'options') return { ...base, recommendedId: null, items: [] };
  if (type === 'services') return { ...base, items: [] };
  if (type === 'bundles') return { ...base, style: 'rows', bundles: [] };
  if (type === 'value') return { ...base, title: t('What you gain'), points: [] };
  return { id: newId(), type: 'info', included: '', files: '', time: '' };
}

function itemPicker(section, quote, ctx, redraw) {
  const options = [h('option', { value: '' }, t('Add from price list…')), ...ctx.settings.priceList.map((s) => h('option', { value: s.id }, s.nameEn || t('New service'))), h('option', { value: '__custom' }, t('Custom item'))];
  return h('select', {
    'aria-label': t('Add item'),
    onChange: (e) => {
      const service = ctx.settings.priceList.find((s) => s.id === e.target.value);
      if (!e.target.value) return;
      section.items.push(service ? itemFromService(service) : emptyItem());
      redraw();
    },
  }, options);
}

function itemEditor(section, item, quote, onChange, redraw) {
  const isOption = section.type === 'options';
  return h('div', { class: 'item', 'data-item': item.id },
    h('div', { class: 'row' },
      h('div', { class: 'grow' }, field(t('Name'), textInput(item, 'name', onChange))),
      field(t('Qty'), numberInput(item, 'qty', () => { delete item.needsCheck; onChange(); }, { min: '1', step: '1', style: 'width:70px' })),
      field(t('Manual price'), numberInput(item, 'unitPriceOverride', onChange, { style: 'width:110px' })),
    ),
    h('div', { class: 'row small' },
      h('span', { class: 'price' }),
      isOption ? h('label', { class: 'c' }, h('input', { type: 'radio', name: `rec_${section.id}`, checked: section.recommendedId === item.id, onChange: () => { section.recommendedId = item.id; onChange(); } }), t('Recommended')) : '',
      h('label', { class: 'c' }, h('input', { type: 'checkbox', checked: Boolean(item.priceFrom), onChange: (e) => { item.priceFrom = e.target.checked; onChange(); } }), t('"From" price')),
      h('button', { class: 'btn small', style: 'margin-left:auto', onClick: () => { section.items.splice(section.items.indexOf(item), 1); redraw(); } }, t('Remove')),
    ),
    item.needsCheck ? h('p', { class: 'small muted' }, t('Check the quantity, Claude could not read it.')) : '',
    item.sourceQuote ? h('p', { class: 'small muted' }, t('From the message: "{v}"', { v: item.sourceQuote })) : '',
    isOption
      ? [field(t('Subtitle'), textInput(item, 'subtitle', onChange)), field(t('Points, one per line'), linesArea(item, 'bullets', onChange))]
      : [field(t('Description'), textArea(item, 'description', onChange)), field(t('Small note under the price'), textInput(item, 'subNote', onChange))],
  );
}

function bundleEditor(section, bundle, quote, onChange, redraw) {
  const items = quote.sections.flatMap((s) => s.items ?? []);
  return h('div', { class: 'item', 'data-bundle': bundle.id },
    h('div', { class: 'row' },
      h('div', { class: 'grow' }, field(t('Bundle name'), textInput(bundle, 'name', onChange))),
      field(t('Manual price'), numberInput(bundle, 'priceOverride', onChange, { style: 'width:110px' })),
    ),
    h('div', { class: 'chips' }, items.map((item) => h('label', { class: 'c' },
      h('input', {
        type: 'checkbox', checked: bundle.itemIds.includes(item.id),
        onChange: (e) => {
          bundle.itemIds = e.target.checked ? [...bundle.itemIds, item.id] : bundle.itemIds.filter((id) => id !== item.id);
          onChange();
        },
      }), item.name || t('No name')))),
    h('div', { class: 'row small' },
      h('span', { class: 'price' }),
      h('button', { class: 'btn small', style: 'margin-left:auto', onClick: () => { section.bundles.splice(section.bundles.indexOf(bundle), 1); redraw(); } }, t('Remove')),
    ),
  );
}

function sectionEditor(section, index, quote, ctx, onChange, redraw) {
  const move = (delta) => {
    const [s] = quote.sections.splice(index, 1);
    quote.sections.splice(index + delta, 0, s);
    redraw();
  };
  const head = section.type === 'info' ? [] : [
    h('div', { class: 'grid2' }, field(t('Small overline'), textInput(section, 'eyebrow', onChange)), field(t('Title'), textInput(section, 'title', onChange))),
    field(t('Intro'), textArea(section, 'intro', onChange, { rows: 2 })),
  ];
  const body = [];
  if (section.items) {
    body.push(section.items.map((item) => itemEditor(section, item, quote, onChange, redraw)));
    if (section.type !== 'options' || section.items.length < 3) body.push(itemPicker(section, quote, ctx, redraw));
    if (section.type === 'options' && section.items.length < 2) body.push(h('p', { class: 'small muted' }, t('Add 2 or 3 options.')));
  }
  if (section.type === 'bundles') {
    body.push(
      field(t('Style'), h('select', { onChange: (e) => { section.style = e.target.value; onChange(); } },
        h('option', { value: 'rows', selected: section.style === 'rows' }, t('Rows with a crossed out price')),
        h('option', { value: 'banner', selected: section.style === 'banner' }, t('Dark banner')))),
      section.bundles.map((bundle) => bundleEditor(section, bundle, quote, onChange, redraw)),
      h('div', {}, h('button', { class: 'btn small', onClick: () => { section.bundles.push({ id: newId(), name: '', itemIds: [], priceOverride: null, caption: 'one off' }); redraw(); } }, t('Add bundle'))),
    );
  }
  if (section.type === 'value') {
    body.push(
      field(t('Points, one per line'), linesArea(section, 'points', onChange, { rows: 5 })),
      h('p', { class: 'small muted' }, t('No promised numbers or results. Check the text before sending.')),
      ctx.writeValue ? h('div', {}, h('button', { class: 'btn small', onClick: (e) => ctx.writeValue(e.currentTarget) }, t('Write with Claude'))) : '',
    );
  }
  if (section.type === 'info') {
    const d = ctx.settings.infoCards.en;
    body.push(
      field(t('Included'), textArea(section, 'included', onChange, { rows: 2, placeholder: d.included })),
      field(t('Files'), textArea(section, 'files', onChange, { rows: 2, placeholder: d.files })),
      field(t('Timing'), textArea(section, 'time', onChange, { rows: 2, placeholder: t('Delivery date to be agreed.') })),
    );
  } else {
    body.push(field(t('Note under the section'), textArea(section, 'note', onChange, { rows: 2 })));
  }
  return h('section', { class: 'card' },
    h('div', { class: 'row' },
      h('h2', { class: 'grow' }, t(TYPE_LABELS[section.type])),
      h('button', { class: 'btn small', disabled: index === 0, 'aria-label': t('Move up'), onClick: () => move(-1) }, t('Up')),
      h('button', { class: 'btn small', disabled: index === quote.sections.length - 1, 'aria-label': t('Move down'), onClick: () => move(1) }, t('Down')),
      h('button', { class: 'btn small', onClick: () => { quote.sections.splice(index, 1); redraw(); } }, t('Remove')),
    ),
    head, body,
  );
}

export function renderSections(root, quote, ctx, onChange, redraw) {
  root.replaceChildren(
    ...quote.sections.map((section, i) => sectionEditor(section, i, quote, ctx, onChange, redraw)),
    h('div', { class: 'row' }, h('span', { class: 'small muted' }, t('Add section:')),
      Object.entries(TYPE_LABELS).map(([type, label]) => h('button', { class: 'btn small', onClick: () => { quote.sections.push(newSection(type)); redraw(); } }, t(label)))),
  );
}

/** Refreshes the price text inside the editors without touching the inputs. */
export function paintPrices(root, totals) {
  root.querySelectorAll('[data-item]').forEach((el) => {
    const p = totals.items[el.dataset.item];
    if (!p) return;
    el.classList.toggle('flag', p.needsPrice);
    const span = el.querySelector('.price');
    const market = { below: ['warn', t('below market')], within: ['ok', t('within market')], above: ['pink', t('above market')] }[p.market];
    span.replaceChildren(p.needsPrice
      ? h('span', { class: 'pill warn' }, t('To check'))
      : h('b', {}, `${p.priceFrom ? 'from ' : ''}${formatMoney(p.lineTotal)}${p.monthly ? '/month' : ''}`));
    if (market && !p.needsPrice) span.append(' ', h('span', { class: `pill ${market[0]}` }, market[1]));
  });
  root.querySelectorAll('[data-bundle]').forEach((el) => {
    const b = totals.bundles[el.dataset.bundle];
    if (b) el.querySelector('.price').replaceChildren(h('s', { class: 'muted' }, formatMoney(b.fullPrice)), ' ', h('b', {}, formatMoney(b.price)));
  });
}
