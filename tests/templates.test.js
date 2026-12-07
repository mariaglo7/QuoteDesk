// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { fallbackMessage, fallbackFollowUp } from '../web/src/templates.js';
import { calcQuote } from '../web/src/pricing.js';
import { TEST_SETTINGS as S } from './fixtures/settings.js';
import { REFERENCE } from './fixtures/reference.js';

const T = calcQuote(REFERENCE, S);
const args = (q = REFERENCE, totals = T) => ({ quote: q, totals, settings: S, offerUrl: 'https://x.test/#a.b' });
const noDashes = (s) => assert.ok(!/[—–]| - /.test(s), s);

test('fallback message has prices, link, signature and no dashes', () => {
  const m = fallbackMessage(args());
  assert.ok(m.includes('£380'));
  assert.ok(m.includes('https://x.test/#a.b'));
  assert.ok(m.includes('jo@example.com'));
  assert.ok(m.includes('Northlight Studio'));
  assert.ok(m.includes('2 rounds of revisions'));
  noDashes(m);
});

test('fallback greets by first name, in English', () => {
  assert.ok(fallbackMessage(args()).startsWith('Hi Alex,'));
  assert.ok(fallbackMessage(args({ ...REFERENCE, client: { name: '', company: 'X', email: '' } })).startsWith('Hi,'));
});

test('website quotes say hosting is bought by the client', () => {
  assert.match(fallbackMessage(args(REFERENCE, { ...T, hasWebsite: true })), /[Hh]osting/);
  assert.doesNotMatch(fallbackMessage(args()), /[Hh]osting/);
});

test('missing questions are included', () => {
  assert.ok(fallbackMessage(args({ ...REFERENCE, missing: ['Do you have a domain?'] })).includes('Do you have a domain?'));
});

test('fallback follow up is in English with the link', () => {
  assert.ok(fallbackFollowUp(args()).includes('https://x.test/#a.b'));
  assert.ok(fallbackFollowUp(args()).startsWith('Hi Alex,'));
  assert.ok(fallbackFollowUp(args()).includes('valid for 7 days'));
  noDashes(fallbackFollowUp(args()));
});

test('fallback message mentions the value points', () => {
  const q = { ...REFERENCE, sections: [...REFERENCE.sections, { id: 'v', type: 'value', title: 'What you gain', points: ['A consistent brand', 'Less work for you', 'Support'] }] };
  assert.ok(fallbackMessage(args(q, calcQuote(q, S))).includes('A consistent brand'));
});
