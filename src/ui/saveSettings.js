// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';

/** Saves the settings when the user presses Save settings, then confirms with a short message. */
export async function saveSettingsNow({ save, toast }) {
  try {
    await save();
    toast(t('Settings saved'));
  } catch {
    toast(t('Saving failed. Try again.'));
  }
}
