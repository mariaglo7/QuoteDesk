// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { adjustMessage } from '../web/src/messageTools.js';
import { missingOfferFacts } from '../web/src/claude.js';
import { calcQuote } from '../web/src/pricing.js';
import { offerItems } from '../web/src/quote.js';
import { TEST_SETTINGS as S } from './fixtures/settings.js';
import { REFERENCE } from './fixtures/reference.js';

const URL_ = 'https://x.test/offer/#a.b';
const fresh = () => structuredClone({ ...REFERENCE, message: '' });
const ctx = (quote, sample = null) => ({ quote, totals: calcQuote(quote, S), settings: S, offerUrl: URL_, sample });
const noDashes = (s) => assert.ok(!/[—–]| - /.test(s), s);

/** Runs one button and stores the result on the quote, as the screen does. */
async function press(action, c) {
  const result = await adjustMessage({ action, ...c });
  Object.assign(c.quote, { message: result.message, messageStyle: result.style, messageOriginal: result.original });
  return result.message;
}

function keepsEveryPrice(text, c) {
  assert.deepEqual(missingOfferFacts(text, c.quote, c.totals), [], text);
  for (const { name, amount } of offerItems(c.quote, c.totals)) {
    assert.ok(text.includes(name), name);
    assert.ok(text.includes(amount), amount);
  }
  noDashes(text);
}

// Template mode: no Claude API key, as in the live demo.

test('template: every button gives a visibly different message', async () => {
  const c = ctx(fresh());
  const original = await press('write', c);
  const shorter = await press('shorter', c);
  await press('original', c);
  const warmer = await press('warmer', c);
  await press('original', c);
  const longer = await press('longer', c);
  assert.equal(new Set([original, shorter, warmer, longer]).size, 4);
  assert.ok(shorter.length < original.length);
  assert.ok(longer.length > original.length);
});

test('template: warmer has a friendly greeting, a thank you and a kind closing', async () => {
  const c = ctx(fresh());
  await press('write', c);
  const warm = await press('warmer', c);
  assert.match(warm, /^Hi Alex, I hope you are well/);
  assert.match(warm, /Thank you so much for your enquiry/);
  assert.match(warm, /pleasure to work with you/);
  keepsEveryPrice(warm, c);
});

test('template: longer adds what each service includes, revisions, deposit and next steps', async () => {
  const c = ctx(fresh());
  await press('write', c);
  const long = await press('longer', c);
  assert.ok(long.includes('Setting up and fully completing the Google Business Profile'));
  assert.ok(long.includes('A new layout for every page'));
  assert.match(long, /2 rounds of revisions/);
  assert.match(long, /extra round £40/);
  assert.match(long, /50% deposit/);
  assert.match(long, /Next steps:\n1\. /);
  keepsEveryPrice(long, c);
});

test('template: shorter keeps every service and price', async () => {
  const c = ctx(fresh());
  await press('write', c);
  keepsEveryPrice(await press('shorter', c), c);
});

test('template: buttons work one after another and the original comes back', async () => {
  const c = ctx(fresh());
  const original = await press('write', c);
  const warm = await press('warmer', c);
  const warmLong = await press('longer', c);
  assert.notEqual(warmLong, warm);
  assert.match(warmLong, /Thank you so much/);
  assert.match(warmLong, /Next steps:/);
  const warmShort = await press('shorter', c);
  assert.ok(warmShort.length < warmLong.length);
  assert.match(warmShort, /Thank you so much/);
  keepsEveryPrice(warmShort, c);
  assert.equal(await press('original', c), original);
});

test('template: a button pressed before Write message still works', async () => {
  const c = ctx(fresh());
  const warm = await press('warmer', c);
  assert.match(warm, /Thank you so much/);
  assert.notEqual(await press('original', c), warm);
});

// Claude mode: with an API key. The fake Claude records each prompt and answers with a fixed text.

function fakeClaude(answers) {
  const prompts = [];
  const sample = async (prompt) => {
    prompts.push(prompt);
    const next = answers.shift();
    return { text: typeof next === 'function' ? next(prompt) : next, truncated: false };
  };
  return { sample, prompts };
}

const pricesText = (c) => offerItems(c.quote, c.totals).map((i) => `${i.name}: ${i.amount}`).join('\n');

test('claude: warmer and longer rewrite the current message and keep the link in code', async () => {
  const c = ctx(fresh());
  const prices = pricesText(c);
  const claude = fakeClaude([
    `Hi Alex,\n${prices}\nOnline: {{LINK}}`,
    `Hi Alex, so lovely to hear from you!\n${prices}\nOnline: {{LINK}}`,
    `Hi Alex, so lovely to hear from you!\n${prices}\nEach service in detail. Next steps.\nOnline: {{LINK}}`,
  ]);
  c.sample = claude.sample;
  const original = await press('write', c);
  assert.ok(original.includes(URL_));
  const warm = await press('warmer', c);
  assert.match(warm, /lovely/);
  assert.match(claude.prompts[1], /warmer/i);
  assert.ok(claude.prompts[1].includes('Hi Alex,\n'), 'the current message is sent to be rewritten');
  assert.ok(!claude.prompts[1].includes(URL_), 'the signed link never goes to Claude');
  assert.ok(claude.prompts[1].includes('{{LINK}}'));
  const long = await press('longer', c);
  assert.match(claude.prompts[2], /longer/i);
  assert.ok(claude.prompts[2].includes('so lovely to hear from you'), 'longer builds on the warmer version');
  assert.ok(long.includes(URL_));
  assert.equal(await press('original', c), original);
  assert.equal(claude.prompts.length, 3, 'going back to the original does not call Claude');
});

test('claude: shorter, longer and warmer each send their own instruction', async () => {
  const c = ctx(fresh());
  const prices = pricesText(c);
  const claude = fakeClaude([`Hi\n${prices}`, `Hi\n${prices}`, `Hi\n${prices}`, `Hi\n${prices}`]);
  c.sample = claude.sample;
  await press('write', c);
  for (const action of ['shorter', 'longer', 'warmer']) await press(action, c);
  const [, shorter, longer, warmer] = claude.prompts;
  assert.match(shorter, /shorter/i);
  assert.match(longer, /revision/i);
  assert.match(longer, /next steps/i);
  assert.match(warmer, /thank/i);
  assert.equal(new Set([shorter, longer, warmer]).size, 3);
  for (const p of claude.prompts.slice(1)) assert.match(p, /never change/i);
});

test('claude: an answer that changes or drops a price is refused and the message stays', async () => {
  const c = ctx(fresh());
  const prices = pricesText(c);
  const claude = fakeClaude([`Hi\n${prices}`, `Hi\n${prices.replace('£380', '£350')}`, 'Hi, short and sweet.']);
  c.sample = claude.sample;
  const original = await press('write', c);
  await assert.rejects(adjustMessage({ action: 'warmer', ...c }), { code: 'prices_changed' });
  await assert.rejects(adjustMessage({ action: 'shorter', ...c }), { code: 'prices_changed' });
  assert.equal(c.quote.message, original);
});

test('missingOfferFacts lists the services and prices a text leaves out', () => {
  const c = ctx(fresh());
  assert.deepEqual(missingOfferFacts(pricesText(c), c.quote, c.totals), []);
  const missing = missingOfferFacts(pricesText(c).replace('Website refresh', 'Site'), c.quote, c.totals);
  assert.deepEqual(missing, ['Website refresh']);
});

test('template: after a price changes, Original shows the new price', async () => {
  const c = ctx(fresh());
  await press('write', c);
  await press('warmer', c);
  c.quote.sections[1].items[0].unitPriceOverride = 95;
  c.totals = calcQuote(c.quote, S);
  const original = await press('original', c);
  assert.ok(original.includes('Double sided A5 flyer: £95'));
  assert.ok(!original.includes('Double sided A5 flyer: £75'));
});
