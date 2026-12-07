// Code written with help from Claude (Anthropic)
// QuoteDesk is English only: no Polish words in code, labels, comments or file names.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SKIP = new Set(['node_modules', '.git', '_site', 'fonts', 'docs', '.claude', '.superpowers', 'no-polish.test.js']);
const CODE = /\.(js|mjs|php|html|css|json)$/;
const DOCS_CHECKED = ['README.md', 'CLAUDE.md', 'hostinger/offer/GUIDE.md'];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name) || name === 'test-links.txt' || name === 'package-lock.json') return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? [path, ...walk(path)] : [path];
  });
}

const paths = walk(root);
const files = [...paths.filter((p) => CODE.test(p) && statSync(p).isFile()), ...DOCS_CHECKED.map((p) => join(root, p))];

// Common Polish words from the old interface, data and file names, matched as whole words.
const WORDS = ['oferta', 'oferty', 'ofert', 'klient', 'klienta', 'wycena', 'wyceny', 'cennik', 'usluga', 'uslugi', 'ustawienia', 'zapisz',
  'pakiet', 'zaliczka', 'szkic', 'wiadomosc', 'poprawki', 'dla', 'jest', 'nie', 'oraz', 'czy', 'sie', 'instrukcja', 'mies', 'sztuka', 'podstrona'];
const POLISH_LETTERS = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;

test('no Polish letters in code, tests, the offer page or the root files', () => {
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => assert.ok(!POLISH_LETTERS.test(line), `${relative(root, file)}:${i + 1} ${line.trim()}`));
  }
});

test('no common Polish words in code, tests, the offer page or the root files', () => {
  const pattern = new RegExp(`\\b(${WORDS.join('|')})\\b`, 'i');
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      const match = line.match(pattern);
      assert.equal(match, null, `${relative(root, file)}:${i + 1} "${match?.[0]}" in ${line.trim()}`);
    });
  }
});

test('no Polish language fields or values left in the code', () => {
  for (const file of files.filter((f) => /\.(js|mjs|php)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /\b\w+Pl\b|'pl'|\bpl\b:|labelPl|hostingerPl/, relative(root, file));
  }
});

test('no Polish words in file or folder names', () => {
  const pattern = new RegExp(`(${WORDS.join('|')})`, 'i');
  for (const path of [...paths, ...readdirSync(join(root, 'docs'), { recursive: true }).map((p) => join(root, 'docs', p))]) {
    const name = relative(root, path);
    assert.ok(!pattern.test(name.replace(/\\/g, '/').split('/').at(-1)) && !POLISH_LETTERS.test(name), name);
  }
});
