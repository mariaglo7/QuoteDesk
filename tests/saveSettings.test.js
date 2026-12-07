// Code written with help from Claude (Anthropic)
import test from 'node:test';
import assert from 'node:assert/strict';
import { saveSettingsNow } from '../web/src/ui/saveSettings.js';

test('Save settings shows "Settings saved" after the save finishes', async () => {
  const toasts = [];
  const writes = [];
  await saveSettingsNow({
    save: async () => { await new Promise((r) => setTimeout(r, 5)); writes.push('settings'); },
    toast: (m) => toasts.push(m),
  });
  assert.deepEqual(writes, ['settings']);
  assert.deepEqual(toasts, ['Settings saved']);
});

test('Save settings shows the error when the save fails', async () => {
  const toasts = [];
  await saveSettingsNow({ save: async () => { throw new Error('quota'); }, toast: (m) => toasts.push(m) });
  assert.deepEqual(toasts, ['Saving failed. Try again.']);
});
