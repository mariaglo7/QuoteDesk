// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { addService } from '../web/src/ui/addService.js';

/** A redraw that, like the real Settings page, only builds the editors after an await. */
function fakePage(settings) {
  const editors = new Map();
  const scrolled = [];
  return {
    scrolled,
    redraw: async () => {
      await new Promise((r) => setTimeout(r, 5));
      editors.clear();
      for (const s of settings.priceList) editors.set(s.id, { open: false, scrollIntoView: () => scrolled.push(s.id) });
    },
    editorFor: (id) => editors.get(id),
  };
}

test('add service waits for the redraw, then opens and scrolls to the new editor', async () => {
  const settings = { priceList: [{ id: 'logo', nameEn: 'Logo', price: 250 }] };
  const page = fakePage(settings);
  const service = await addService(settings, page);
  assert.equal(settings.priceList.length, 2);
  assert.equal(settings.priceList.at(-1), service);
  assert.equal(page.editorFor(service.id).open, true);
  assert.equal(page.editorFor('logo').open, false);
  assert.deepEqual(page.scrolled, [service.id]);
});

test('the new service is blank, English only and priced in code later', async () => {
  const settings = { priceList: [] };
  const service = await addService(settings, fakePage(settings));
  assert.equal(service.nameEn, '');
  assert.equal(service.price, null);
  assert.equal(service.unit, 'item');
  assert.ok(Object.keys(service).every((k) => !k.endsWith('Pl')), Object.keys(service).join());
});

test('add service does not throw when no editor is found', async () => {
  const settings = { priceList: [] };
  await assert.doesNotReject(addService(settings, { redraw: async () => {}, editorFor: () => undefined }));
  assert.equal(settings.priceList.length, 1);
});
