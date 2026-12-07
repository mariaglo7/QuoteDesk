// Code written with help from Claude (Anthropic)
import { t } from '../i18n.js';

/** Builds and saves the offer PDF, then confirms with a short message. A cancelled save stays silent. */
export async function savePdf({ build, filename, downloads, toast }) {
  try {
    const doc = await build();
    if (downloads) await downloads.save({ filename, data: doc.output('arraybuffer') });
    else doc.save(filename);
    toast(t('PDF downloaded'));
  } catch (e) {
    if (e?.code !== 'cancelled') toast(t('The PDF could not be saved.'));
  }
}
