// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { t } from '../web/src/i18n.js';

const dir = new URL('../web/src/ui/', import.meta.url);
const sources = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8'));
const literals = sources.flatMap((s) => [...s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]));

test('t fills {v} and {n} and leaves other text alone', () => {
  assert.equal(t('Page {n}', { n: 2 }), 'Page 2');
  assert.equal(t('Deadline: {v}', { v: '2026-12-08' }), 'Deadline: 2026-12-08');
  assert.equal(t('Offers'), 'Offers');
});

test('the interface has plenty of text and all of it is plain English', () => {
  assert.ok(literals.length > 100);
  for (const text of literals) assert.match(text, /^[\x20-\x7E…“”"‘’×€£]*$/, text);
});

test('interface text has no dashes', () => {
  for (const text of literals) assert.ok(!/[—–]| - /.test(text), text);
});
