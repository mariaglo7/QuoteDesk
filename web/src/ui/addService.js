// Code written with help from Claude (Anthropic)
// Adds a service in Settings. The page redraws asynchronously, so the new editor is looked up by id only after the redraw.
import { blankService } from '../defaults.js';

export async function addService(settings, { redraw, editorFor }) {
  const service = blankService();
  settings.priceList.push(service);
  await redraw();
  const editor = editorFor(service.id);
  if (editor) {
    editor.open = true;
    editor.scrollIntoView?.({ block: 'center' });
    editor.querySelector?.('input')?.focus({ preventScroll: true });
  }
  return service;
}
