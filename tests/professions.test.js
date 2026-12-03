// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFESSIONS, applyProfession, starterSections } from '../web/src/professions.js';
import { DEFAULT_SETTINGS } from '../web/src/defaults.js';
import { calcQuote } from '../web/src/pricing.js';

test('six creative professions, each with at least 4 unpriced bilingual services', () => {
  assert.deepEqual(PROFESSIONS.map((p) => p.id), ['graphic', 'web', 'photo', 'social', 'copy', 'video']);
  for (const p of PROFESSIONS) {
    assert.ok(p.labelPl && p.labelEn, p.id);
    assert.ok(p.services.length >= 4, p.id);
    for (const s of p.services) {
      assert.equal(s.price, null, `${p.id}/${s.id}`);
      assert.ok(s.namePl && s.nameEn && s.descPl && s.descEn, `${p.id}/${s.id}`);
    }
    assert.equal(new Set(p.services.map((s) => s.id)).size, p.services.length, p.id);
  }
});

test('applying a profession replaces example services and remembers the choice', () => {
  const s = applyProfession(DEFAULT_SETTINGS, 'photo');
  assert.equal(s.profession, 'photo');
  assert.ok(s.priceList.some((x) => x.id === 'photo-session'));
  assert.ok(!s.priceList.some((x) => x.id === 'logo'));
});

test('applying a profession keeps services the user already priced', () => {
  const mine = { ...DEFAULT_SETTINGS, priceList: DEFAULT_SETTINGS.priceList.map((x) => (x.id === 'logo' ? { ...x, price: 300 } : x)) };
  const s = applyProfession(mine, 'social');
  assert.equal(s.priceList.find((x) => x.id === 'logo').price, 300);
  assert.ok(s.priceList.some((x) => x.id === 'social-growth'));
});

test('unknown profession leaves settings unchanged', () => {
  assert.equal(applyProfession(DEFAULT_SETTINGS, 'electrician'), DEFAULT_SETTINGS);
});

test('social media starts with three monthly packages as options', () => {
  const s = applyProfession(DEFAULT_SETTINGS, 'social');
  const sections = starterSections(s, 'pl');
  const options = sections.find((x) => x.type === 'options');
  assert.equal(options.items.length, 3);
  assert.equal(options.recommendedId, options.items[1].id);
  assert.ok(calcQuote({ clientTypeId: 'sole', sections }, s).items[options.items[0].id].monthly);
});

test('every profession starts with services, a value section and info cards', () => {
  for (const p of PROFESSIONS) {
    const sections = starterSections(applyProfession(DEFAULT_SETTINGS, p.id), 'en');
    assert.ok(sections.some((x) => (x.items ?? []).length > 0), p.id);
    assert.equal(sections.find((x) => x.type === 'value').title, 'What you gain');
    assert.equal(sections.at(-1).type, 'info');
  }
});
