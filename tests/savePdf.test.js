// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { savePdf } from '../web/src/ui/savePdf.js';

function fakeDoc() {
  const saved = [];
  return { saved, save: (name) => saved.push(name), output: () => new ArrayBuffer(4) };
}

test('a downloaded PDF shows "PDF downloaded"', async () => {
  const doc = fakeDoc();
  const toasts = [];
  await savePdf({ build: async () => doc, filename: 'client_offer_20261207.pdf', toast: (m) => toasts.push(m) });
  assert.deepEqual(doc.saved, ['client_offer_20261207.pdf']);
  assert.deepEqual(toasts, ['PDF downloaded']);
});

test('saving through the host downloads also confirms, after the save finishes', async () => {
  const toasts = [];
  const files = [];
  const downloads = { save: async (file) => { await new Promise((r) => setTimeout(r, 5)); files.push(file.filename); } };
  await savePdf({ build: async () => fakeDoc(), filename: 'a.pdf', downloads, toast: (m) => toasts.push(m) });
  assert.deepEqual(files, ['a.pdf']);
  assert.deepEqual(toasts, ['PDF downloaded']);
});

test('a failed save shows the error and no confirmation', async () => {
  const toasts = [];
  await savePdf({ build: async () => { throw new Error('boom'); }, filename: 'a.pdf', toast: (m) => toasts.push(m) });
  assert.deepEqual(toasts, ['The PDF could not be saved.']);
});

test('a cancelled save shows nothing', async () => {
  const toasts = [];
  const downloads = { save: async () => { throw Object.assign(new Error('cancelled'), { code: 'cancelled' }); } };
  await savePdf({ build: async () => fakeDoc(), filename: 'a.pdf', downloads, toast: (m) => toasts.push(m) });
  assert.deepEqual(toasts, []);
});
