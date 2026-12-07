// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFESSIONS, applyProfessions, chosenProfessions, starterSections } from '../web/src/professions.js';
import { DEFAULT_SETTINGS } from '../web/src/defaults.js';
import { calcQuote } from '../web/src/pricing.js';

test('six creative professions, each with at least 4 unpriced English services', () => {
  assert.deepEqual(PROFESSIONS.map((p) => p.id), ['graphic', 'web', 'photo', 'social', 'copy', 'video']);
  for (const p of PROFESSIONS) {
    assert.ok(p.labelEn && Object.keys(p).every((k) => !k.endsWith('Pl')), p.id);
    assert.ok(p.services.length >= 4, p.id);
    for (const s of p.services) {
      assert.equal(s.price, null, `${p.id}/${s.id}`);
      assert.ok(s.nameEn && s.descEn, `${p.id}/${s.id}`);
      assert.ok(Object.keys(s).every((k) => !k.endsWith('Pl')), `${p.id}/${s.id}`);
    }
    assert.equal(new Set(p.services.map((s) => s.id)).size, p.services.length, p.id);
  }
});

test('applying a profession replaces example services and remembers the choice', () => {
  const s = applyProfessions(DEFAULT_SETTINGS, ['photo']);
  assert.deepEqual(s.professions, ['photo']);
  assert.ok(s.priceList.some((x) => x.id === 'photo-session'));
  assert.ok(!s.priceList.some((x) => x.id === 'logo'));
});

test('applying a profession keeps services the user already priced', () => {
  const mine = { ...DEFAULT_SETTINGS, priceList: DEFAULT_SETTINGS.priceList.map((x) => (x.id === 'logo' ? { ...x, price: 300 } : x)) };
  const s = applyProfessions(mine, ['social']);
  assert.equal(s.priceList.find((x) => x.id === 'logo').price, 300);
  assert.ok(s.priceList.some((x) => x.id === 'social-growth'));
});

test('unknown professions are ignored', () => {
  assert.deepEqual(applyProfessions(DEFAULT_SETTINGS, ['electrician', 'web']).professions, ['web']);
});

test('several professions combine their services without duplicates', () => {
  const s = applyProfessions(DEFAULT_SETTINGS, ['graphic', 'web']);
  assert.ok(s.priceList.some((x) => x.id === 'logo'));
  assert.ok(s.priceList.some((x) => x.id === 'website-page'));
  assert.equal(new Set(s.priceList.map((x) => x.id)).size, s.priceList.length);
});

test('removing a profession drops its unpriced services but keeps priced ones', () => {
  const both = applyProfessions(DEFAULT_SETTINGS, ['graphic', 'web']);
  const priced = { ...both, priceList: both.priceList.map((x) => (x.id === 'flyer' ? { ...x, price: 90 } : x)) };
  const s = applyProfessions(priced, ['web']);
  assert.ok(!s.priceList.some((x) => x.id === 'logo'));
  assert.equal(s.priceList.find((x) => x.id === 'flyer').price, 90);
});

test('an older single profession setting is still read', () => {
  assert.deepEqual(chosenProfessions({ profession: 'photo' }), ['photo']);
  assert.deepEqual(chosenProfessions({ professions: ['web', 'graphic'] }), ['web', 'graphic']);
  assert.deepEqual(chosenProfessions({}), []);
});

test('a web and graphic designer starts with services from both', () => {
  const sections = starterSections(applyProfessions(DEFAULT_SETTINGS, ['web', 'graphic']));
  const ids = sections.find((x) => x.type === 'services').items.map((i) => i.serviceId);
  assert.ok(ids.includes('website-page') && ids.includes('logo'), ids.join());
});

test('social media starts with three monthly packages as options', () => {
  const s = applyProfessions(DEFAULT_SETTINGS, ['social']);
  const sections = starterSections(s);
  const options = sections.find((x) => x.type === 'options');
  assert.equal(options.items.length, 3);
  assert.equal(options.recommendedId, options.items[1].id);
  assert.ok(calcQuote({ clientTypeId: 'sole', sections }, s).items[options.items[0].id].monthly);
});

test('every profession starts with services, a value section and info cards', () => {
  for (const p of PROFESSIONS) {
    const sections = starterSections(applyProfessions(DEFAULT_SETTINGS, [p.id]));
    assert.ok(sections.some((x) => (x.items ?? []).length > 0), p.id);
    assert.equal(sections.find((x) => x.type === 'value').title, 'What you gain');
    assert.equal(sections.at(-1).type, 'info');
  }
});
