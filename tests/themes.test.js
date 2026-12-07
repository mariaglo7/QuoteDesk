// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, mix, uiThemeVars } from '../web/src/themes.js';

test('six themes with valid, distinct colours', () => {
  assert.equal(THEMES.length, 6);
  for (const t of THEMES) {
    assert.match(t.dark, /^#[0-9A-F]{6}$/);
    assert.match(t.accent, /^#[0-9A-F]{6}$/);
    assert.ok(t.nameEn);
    assert.ok(Object.keys(t).every((k) => !k.endsWith('Pl')), t.id);
  }
  assert.equal(new Set(THEMES.map((t) => t.id)).size, 6);
  assert.deepEqual(THEMES[0], { id: 'brown-navy', nameEn: 'Brown and navy', dark: '#2B211D', accent: '#1F3A5F' });
});

test('mix blends towards white', () => {
  assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080');
  assert.equal(mix('#1F3A5F', '#FFFFFF', 0), '#1F3A5F');
});

test('ui variables follow the profile, with a lighter accent for dark mode and readable text', () => {
  const v = uiThemeVars({ dark: '#2B211D', accent: '#1F3A5F' });
  assert.equal(v['--theme-dark'], '#2B211D');
  assert.equal(v['--theme-accent'], '#1F3A5F');
  assert.equal(v['--theme-accent-ink'], '#FFFFFF');
  assert.notEqual(v['--theme-accent-dark'], '#1F3A5F');
});

test('invalid colours fall back to nothing so the stylesheet defaults stay', () => {
  assert.deepEqual(uiThemeVars({ dark: 'red', accent: '' }), {});
});
