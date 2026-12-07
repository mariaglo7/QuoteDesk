// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';
import { h, field, textInput, textArea, copyText, debounce, claudeErrorText } from './dom.js';
import { renderSections, paintPrices } from './sections.js';
import { savePdf } from './savePdf.js';
import { adjustMessage } from '../messageTools.js';
import { offerRecipient } from '../quote.js';
import { loadPdfAssets, loadPdfViewer, loadJsPdf } from './pdfAssets.js';
import { calcQuote, freezePrices } from '../pricing.js';
import { renderOfferPdf } from '../pdf/render.js';
import { buildCopyPrompt, parseCopy, buildValuePrompt, parseValue } from '../claude.js';
import { fallbackMessage } from '../templates.js';
import { makeOfferPayload, encodeOffer, signPayload, buildOfferUrl } from '../offerLink.js';
import { formatMoney, offerFileName, toISODate } from '../text.js';

const today = () => toISODate(new Date());

function highlighted(text, fragments) {
  const parts = [text];
  for (const fragment of fragments ?? []) {
    for (let i = 0; i < parts.length; i += 1) {
      if (typeof parts[i] !== 'string' || !parts[i].includes(fragment)) continue;
      const at = parts[i].indexOf(fragment);
      parts.splice(i, 1, parts[i].slice(0, at), h('mark', {}, fragment), parts[i].slice(at + fragment.length));
      break;
    }
  }
  return parts;
}

async function downscale(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.85); });
}

export function renderDesk(root, ctx, quote) {
  const { settings, store, sample, downloads, toast, navigate } = ctx;
  let tab = 'message';
  let totals = calcQuote(quote, settings);
  let ready = false;
  let alive = true;
  const lastReport = {};

  const summary = h('div', { class: 'summary' });
  const sectionsRoot = h('div', { class: 'stack' });
  const copyNote = h('span', { class: 'small muted' });
  const side = h('div', { class: 'stack' });
  const tabBody = h('div', { class: 'stack' });

  const persist = debounce(() => store.saveQuote(quote).catch(() => toast(t('The offer could not be saved.'))), 800);
  ctx.leave = () => {
    alive = false;
    ctx.writeValue = null;
    return persist.flush();
  };
  const refreshPreview = debounce(() => { if (tab === 'pdf') drawTab(); }, 800);

  const offerDay = () => quote.sentAt?.slice(0, 10) ?? today();
  const blocked = () => totals.needsPrice || quote.sections.length === 0;

  function paintSummary() {
    summary.replaceChildren(
      h('span', {}, t('Estimated value: '), h('b', {}, formatMoney(totals.estimate.oneOff))),
      totals.estimate.monthly ? h('span', {}, h('b', {}, `${formatMoney(totals.estimate.monthly)}/month`)) : '',
      totals.needsPrice ? h('span', { class: 'pill warn' }, t('Fill in the "To check" prices')) : '',
    );
  }

  function changed() {
    totals = calcQuote(quote, settings);
    paintPrices(sectionsRoot, totals);
    paintSummary();
    drawLockNote();
    side.querySelectorAll('.gated').forEach((b) => { b.disabled = blocked(); });
    if (!ready) return;
    if (quote.message) quote.messageStale = true;
    // A message Claude wrote holds the old prices, so it can no longer be the original to go back to.
    if (sample && quote.messageOriginal) quote.messageOriginal = '';
    side.querySelector('[data-action="original"]')?.toggleAttribute('disabled', blocked() || !quote.messageOriginal);
    paintStale();
    refreshLink();
    persist();
    refreshPreview();
  }

  function paintStale() {
    side.querySelector('.stale')?.replaceChildren(quote.message && quote.messageStale ? t('The offer changed. Write the message again.') : '');
  }

  function refreshLink() {
    const input = side.querySelector('.offer-link');
    if (!input) return;
    const button = side.querySelector('.copy-link');
    button.disabled = true;
    offerUrl().then((url) => {
      input.value = url;
      button.disabled = blocked();
    });
  }

  function redrawSections() {
    renderSections(sectionsRoot, quote, ctx, changed, redrawSections);
    changed();
  }

  async function offerUrl() {
    if (!settings.offerBaseUrl || !settings.linkSecret || totals.needsPrice) return '';
    const encoded = await encodeOffer(makeOfferPayload(quote, totals, settings, offerDay()));
    return buildOfferUrl(settings.offerBaseUrl, encoded, await signPayload(encoded, settings.linkSecret));
  }

  async function buildPdf() {
    const { fonts } = await loadPdfAssets();
    const profile = {
      ...settings.profile,
      logoLight: await store.coverDataUrl(settings.profile.logoLight),
      logoDark: await store.coverDataUrl(settings.profile.logoDark),
    };
    return renderOfferPdf({
      jsPDF: await loadJsPdf(), fonts, coverImage: await store.coverDataUrl(quote.coverAssetId),
      quote, totals, settings: { ...settings, profile }, offerUrl: await offerUrl(), today: offerDay(), report: lastReport,
    });
  }

  async function writeCopy(button) {
    if (!sample) return;
    if (button) button.disabled = true;
    copyNote.textContent = t('Claude is writing the offer texts…');
    form.inert = true;
    try {
      const raw = await sample.json(buildCopyPrompt({ quote, settings }), { cache: false });
      if (!alive) return;
      const updated = parseCopy(raw, quote);
      quote.needs = updated.needs;
      quote.sections = updated.sections;
      copyNote.textContent = '';
      drawForm();
      persist();
    } catch (e) {
      copyNote.textContent = claudeErrorText(e);
    }
    form.inert = false;
    if (button) button.disabled = false;
  }

  async function writeValue(button) {
    if (!sample) {
      toast(claudeErrorText({ code: 'not_granted' }));
      return;
    }
    if (button) button.disabled = true;
    copyNote.textContent = t('Claude is writing the "What you gain" section…');
    form.inert = true;
    try {
      const value = parseValue(await sample.json(buildValuePrompt({ quote, settings }), { cache: false }));
      if (!alive) return;
      if (!value) throw new Error('invalid');
      const at = quote.sections.findIndex((s) => s.type === 'value');
      const info = quote.sections.findIndex((s) => s.type === 'info');
      if (at >= 0) quote.sections.splice(at, 1, { ...value, id: quote.sections[at].id });
      else quote.sections.splice(info >= 0 ? info : quote.sections.length, 0, value);
      copyNote.textContent = '';
      drawForm();
      persist();
    } catch (e) {
      copyNote.textContent = claudeErrorText(e);
    }
    form.inert = false;
    if (button) button.disabled = false;
  }
  ctx.writeValue = sample ? writeValue : null;

  async function writeMessage(action, area, buttons) {
    const url = await offerUrl();
    const before = area.value;
    for (const b of buttons) b.disabled = true;
    if (sample && action !== 'original') area.value = t('Claude is writing the message…');
    try {
      const result = await adjustMessage({
        action, quote, totals, settings, offerUrl: url, sample,
        onText: ({ text: partial }) => { area.value = partial; },
      });
      quote.message = result.message;
      quote.messageStyle = result.style;
      quote.messageOriginal = result.original;
      if (result.truncated) toast(t('The message was cut off, write it again.'));
    } catch (e) {
      if (e?.code === 'prices_changed') {
        toast(t('Claude changed a price or a service, so the message was kept as it was.'));
        quote.message = before;
      } else {
        toast(claudeErrorText(e));
        if (action === 'write' || !before) quote.message = fallbackMessage({ quote, totals, settings, offerUrl: url });
        else quote.message = before;
      }
    }
    area.value = quote.message;
    quote.messageStale = false;
    paintStale();
    persist();
    for (const b of buttons) b.disabled = blocked() || (b.dataset.action === 'original' && !quote.messageOriginal);
  }

  function messageTab() {
    const area = textArea(quote, 'message', persist, { class: 'message', 'aria-label': t('Message to the client'), placeholder: t('The client message appears here.') });
    const buttons = [];
    const button = (action, label, primary = false) => {
      const b = h('button', {
        class: primary ? 'btn primary gated' : 'btn gated',
        'data-action': action,
        disabled: blocked() || (action === 'original' && !quote.messageOriginal),
        onClick: () => writeMessage(action, area, buttons),
      }, label);
      buttons.push(b);
      return b;
    };
    return [
      h('div', { class: 'row' },
        button('write', quote.message ? t('Write again') : t('Write message'), true),
        button('shorter', t('Shorter')),
        button('longer', t('Longer')),
        button('warmer', t('Warmer')),
        button('original', t('Original')),
        h('button', { class: 'btn', onClick: () => copyText(area.value, area, toast) }, t('Copy')),
      ),
      h('p', { class: 'small error stale' }, quote.message && quote.messageStale ? t('The offer changed. Write the message again.') : ''),
      area,
    ];
  }

  function pdfTab() {
    const warning = h('p', { class: 'small error' });
    // Found in the user test (P1): with no client yet the cover said only "Offer for".
    const noClient = offerRecipient(quote) ? '' : h('p', { class: 'small error no-client' }, t('The cover has no client yet. Add the company or the client\'s name under Client.'));
    const pages = h('div', { class: 'pdf-pages' }, h('p', { class: 'small muted' }, t('Preparing the preview…')));
    const download = () => savePdf({
      build: buildPdf,
      filename: offerFileName(offerRecipient(quote), new Date()),
      downloads,
      toast,
    });
    (async () => {
      if (blocked()) {
        pages.replaceChildren(h('p', { class: 'small muted' }, t('The preview appears when the offer has sections and prices.')));
        return;
      }
      try {
        const [doc, pdfjs] = await Promise.all([buildPdf(), loadPdfViewer()]);
        if (lastReport.overflow.length) warning.textContent = t('Some text did not fit in the PDF. Shorten: {v}', { v: lastReport.overflow.join(', ') });
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(doc.output('arraybuffer')) }).promise;
        const canvases = [];
        for (let n = 1; n <= pdf.numPages; n += 1) {
          const page = await pdf.getPage(n);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = h('canvas', { width: viewport.width, height: viewport.height, 'aria-label': t('Page {n}', { n }) });
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
          canvases.push(canvas);
        }
        pages.replaceChildren(...canvases);
      } catch {
        pages.replaceChildren(h('p', { class: 'small muted' }, t('The preview is not available, but you can download the PDF.')));
      }
    })();
    return [h('div', { class: 'row' }, h('button', { class: 'btn primary gated', disabled: blocked(), onClick: download }, t('Download PDF'))), noClient, warning, pages];
  }

  function linkTab() {
    if (!settings.linkSecret) return [h('p', {}, t('The link key is missing. Add it in Settings.'))];
    const input = h('input', { class: 'offer-link', readOnly: true, 'aria-label': t('Offer link') });
    offerUrl().then((url) => { input.value = url; });
    return [
      h('p', { class: 'small muted' }, t('The client sees an offer summary and a "Let\'s talk" button. Full descriptions are in the PDF.')),
      input,
      h('div', {}, h('button', { class: 'btn primary gated copy-link', disabled: blocked(), onClick: () => copyText(input.value, input, toast) }, t('Copy offer link'))),
    ];
  }

  function drawTab() {
    const body = { message: messageTab, pdf: pdfTab, link: linkTab }[tab]();
    tabBody.replaceChildren(...body.flat());
  }

  function drawLockNote() {
    side.querySelector('.lock')?.replaceChildren(blocked() ? t('First add sections and fill in all prices.') : '');
  }

  function drawSide() {
    const tabs = [['message', t('Message')], ['pdf', 'PDF'], ...(settings.offerBaseUrl ? [['link', t('Link')]] : [])];
    if (tab === 'link' && !settings.offerBaseUrl) tab = 'message';
    side.replaceChildren(
      h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, label]) => h('button', { class: id === tab ? 'on' : '', role: 'tab', onClick: () => { tab = id; drawSide(); } }, t(label)))),
      h('p', { class: 'small muted lock' }),
      tabBody,
      h('div', { class: 'row' },
        h('button', {
          class: 'btn', disabled: quote.status !== 'draft',
          onClick: () => {
            quote.sections = freezePrices(quote, totals);
            quote.status = 'sent';
            quote.sentAt = new Date().toISOString();
            store.saveQuote(quote).catch(() => toast(t('The offer could not be saved.')));
            toast(t('Marked as sent'));
            const stale = quote.messageStale;
            drawForm();
            quote.messageStale = stale;
            drawSide();
          },
        }, quote.status === 'draft' ? t('Mark as sent') : t('Sent')),
        h('button', { class: 'btn link', onClick: () => navigate('quotes') }, t('All offers')),
      ),
    );
    drawLockNote();
    drawTab();
  }

  function clientCard() {
    const typeChips = h('div', { class: 'chips' });
    const drawChips = () => typeChips.replaceChildren(...settings.clientTypes.map((c) => h('button', {
      class: `chip ${quote.clientTypeId === c.id ? 'on' : ''}`,
      onClick: () => { quote.clientTypeId = c.id; drawChips(); changed(); },
    }, `${c.labelEn} ×${c.multiplier}`)));
    drawChips();
    return h('section', { class: 'card' },
      h('h2', {}, t('Client')),
      h('div', { class: 'grid2' },
        field(t('Company'), textInput(quote.client, 'company', changed)),
        field(t('Full name'), textInput(quote.client, 'name', changed)),
      ),
      typeChips,
      h('div', { class: 'row' },
        h('label', { class: 'c' }, h('input', { type: 'checkbox', checked: quote.rush, onChange: (e) => { quote.rush = e.target.checked; changed(); } }), t('Rush +{n}%', { n: Math.round(settings.rushRate * 100) })),
        quote.deadline ? h('span', { class: 'pill' }, t('Deadline: {v}', { v: quote.deadline })) : '',
        quote.budget ? h('span', { class: 'pill' }, t('Budget: {v}', { v: quote.budget })) : '',
      ),
    );
  }

  function sourceCard() {
    if (!quote.sourceMessage) return '';
    return h('section', { class: 'card' },
      h('h2', {}, t('Client message')),
      h('p', { class: 'source' }, highlighted(quote.sourceMessage, quote.highlights)),
      quote.missing.length ? h('div', { class: 'stack' }, h('p', { class: 'small muted' }, t('What is missing:')), h('ul', { style: 'margin:0;padding-left:18px' }, quote.missing.map((m) => h('li', {}, m)))) : '',
    );
  }

  function coverCard() {
    const redraw = () => drawForm();
    const needRows = quote.needs.map((need, i) => h('div', { class: 'row' },
      h('div', { style: 'width:120px' }, field(t('Label'), textInput(need, 'label', changed))),
      h('div', { class: 'grow' }, field(t('Description'), textInput(need, 'text', changed))),
      h('button', { class: 'btn small', onClick: () => { quote.needs.splice(i, 1); redraw(); changed(); } }, t('Remove')),
    ));
    const upload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        quote.coverAssetId = await store.uploadCover(await downscale(file));
        redraw();
        changed();
      } catch {
        toast(t('The image could not be added.'));
      }
    };
    return h('section', { class: 'card' },
      h('h2', {}, t('Cover')),
      needRows,
      h('div', {}, h('button', { class: 'btn small', onClick: () => { quote.needs.push({ label: '', text: '' }); redraw(); } }, t('Add a "What you need" row'))),
      field(t('Image for the dark panel, without it your logo is shown'), h('input', { type: 'file', accept: 'image/*', onChange: upload })),
      quote.coverAssetId ? h('div', {}, h('button', { class: 'btn small', onClick: () => { quote.coverAssetId = null; redraw(); changed(); } }, t('Remove image'))) : '',
    );
  }

  const form = h('div', { class: 'stack' });
  function drawForm() {
    form.replaceChildren(
      sourceCard(),
      clientCard(),
      coverCard(),
      sectionsRoot,
      h('div', { class: 'row' },
        sample ? h('button', { class: 'btn', onClick: (e) => writeCopy(e.currentTarget) }, t('Write texts')) : '',
        copyNote,
      ),
    );
    redrawSections();
  }

  root.append(h('div', { class: 'page' },
    h('div', { class: 'row' }, h('h1', { class: 'grow' }, quote.client.company || quote.client.name || t('New offer')), summary),
    h('div', { class: 'desk' }, form, h('aside', { class: 'card side' }, side)),
  ));
  drawForm();
  drawSide();
  ready = true;
  if (ctx.autoCopy) {
    ctx.autoCopy = false;
    writeCopy().then(() => { if (alive && !quote.sections.some((s) => s.type === 'value')) writeValue(); });
  }
}
