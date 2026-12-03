// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { newQuote } from '../web/src/quote.js';

test('new offers are written in English', () => {
  assert.equal(newQuote().lang, 'en');
});
