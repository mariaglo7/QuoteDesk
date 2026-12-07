// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { itemFromService, newQuote } from '../web/src/quote.js';

test('an item takes the English name, text and points of the service', () => {
  const item = itemFromService({ id: 'a', nameEn: 'Logo', descEn: 'Logo design.', bulletsEn: ['Three concepts'] }, 2);
  assert.equal(item.name, 'Logo');
  assert.equal(item.description, 'Logo design.');
  assert.deepEqual(item.bullets, ['Three concepts']);
  assert.equal(item.qty, 2);
});

test('a new quote has no language or form of address to choose', () => {
  const quote = newQuote();
  assert.equal('lang' in quote, false);
  assert.equal('address' in quote, false);
});

test('offerRecipient prefers the company, then the person, else nothing', async () => {
  const { offerRecipient } = await import('../web/src/quote.js');
  assert.equal(offerRecipient({ client: { name: 'Kate', company: 'Bakehouse' } }), 'Bakehouse');
  assert.equal(offerRecipient({ client: { name: ' Kate ', company: ' ' } }), 'Kate');
  assert.equal(offerRecipient({ client: { name: '', company: '' } }), '');
});
