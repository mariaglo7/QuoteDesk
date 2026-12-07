// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { stripDashes, slugify, offerFileName, formatMoney, addDays, toISODate, setCurrency } from '../web/src/text.js';

test('stripDashes replaces em and en dashes', () => {
  assert.equal(stripDashes('Hi — here is the offer – total £970'), 'Hi, here is the offer, total £970');
});
test('stripDashes replaces spaced hyphen', () => {
  assert.equal(stripDashes('Logo - 3 concepts'), 'Logo, 3 concepts');
});
test('stripDashes keeps in-word hyphens', () => {
  assert.equal(stripDashes('e-mail and follow-up'), 'e-mail and follow-up');
});
test('stripDashes keeps line breaks', () => {
  assert.equal(stripDashes('Maria\nDesign by Maria'), 'Maria\nDesign by Maria');
});
test('stripDashes handles a dash at line start without leaving a comma', () => {
  assert.equal(stripDashes('Points:\n— logo\n— website'), 'Points:\nlogo\nwebsite');
});
test('slugify removes apostrophes and spaces', () => {
  assert.equal(slugify("Pots 'n Pans"), 'potsnpans');
});
test('slugify folds accented letters', () => {
  assert.equal(slugify('Crème Brûlée Café'), 'cremebruleecafe');
  assert.equal(slugify('\u0141 \u0142 Bakery'), 'llbakery');
});
test('offerFileName is English: company, "offer" and the date', () => {
  assert.equal(offerFileName('Bean There Cafe', new Date('2026-12-07')), 'beantherecafe_offer_20261207.pdf');
});
test('offerFileName falls back to "client" without a company name', () => {
  assert.equal(offerFileName('', new Date('2026-12-07')), 'client_offer_20261207.pdf');
});
test('formatMoney groups thousands with the pound sign', () => {
  assert.equal(formatMoney(1110), '£1,110');
  assert.equal(formatMoney(35), '£35');
});
test('formatMoney formats every currency the English way', () => {
  assert.equal(formatMoney(1110, 'EUR'), '€1,110');
  assert.equal(formatMoney(12500, 'PLN'), 'PLN 12,500');
  assert.equal(formatMoney(35, 'GBP'), '£35');
});
test('setCurrency changes the default', () => {
  setCurrency('PLN');
  assert.equal(formatMoney(280), 'PLN 280');
  setCurrency('GBP');
});
test('addDays crosses month ends', () => {
  assert.equal(addDays('2026-10-22', 7), '2026-10-29');
  assert.equal(addDays('2026-10-28', 7), '2026-11-04');
});
test('toISODate returns the date part', () => {
  assert.equal(toISODate(new Date('2026-10-22T15:00:00Z')), '2026-10-22');
});
