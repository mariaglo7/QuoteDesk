// Code written with help from Claude (Anthropic)
// Quote building blocks shared by the Claude parsers, templates and the Desk.
import { formatMoney } from './text.js';

export function newId() {
  return crypto.randomUUID().slice(0, 8);
}

export function newQuote(now = new Date()) {
  return {
    id: newId(), kind: 'quote', createdAt: now.toISOString(), sentAt: null, status: 'draft',
    client: { name: '', company: '', email: '' },
    clientTypeId: 'sole', rush: false, deadline: null,
    needs: [], coverAssetId: null, sections: [], sourceMessage: '', missing: [], message: '',
  };
}

export function emptyItem(extra = {}) {
  return {
    id: newId(), serviceId: null, name: '', subtitle: '', description: '', bullets: [], qty: 1,
    unitPriceOverride: null, priceFrom: false, subNote: '', sourceQuote: null, ...extra,
  };
}

export function itemFromService(service, qty = 1) {
  return emptyItem({
    serviceId: service.id,
    name: service.nameEn ?? '',
    description: service.descEn ?? '',
    bullets: [...(service.bulletsEn ?? [])],
    qty,
  });
}

/** Short "name: price" lines for messages. */
/** Every priced service and bundle in the offer, with its amount already formatted. Prices come from pricing.js. */
export function offerItems(quote, totals) {
  const list = [];
  for (const section of quote.sections) {
    for (const item of section.items ?? []) {
      const priced = totals.items[item.id];
      if (priced.lineTotal === null) continue;
      list.push({ name: item.name, amount: formatMoney(priced.lineTotal), from: priced.priceFrom, monthly: priced.monthly, item });
    }
    for (const bundle of section.bundles ?? []) {
      list.push({ name: bundle.name, amount: formatMoney(totals.bundles[bundle.id].price), from: false, monthly: false, bundle });
    }
  }
  return list;
}

/** Who the offer is for: the company, else the person, else an empty string. */
export function offerRecipient(quote) {
  return (quote.client?.company ?? '').trim() || (quote.client?.name ?? '').trim();
}

export function offerLines(quote, totals) {
  return offerItems(quote, totals).map((i) => `${i.name}: ${i.from ? 'from ' : ''}${i.amount}${i.monthly ? '/month' : ''}`);
}
