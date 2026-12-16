// Ways out of the page: clipboard, file download, mailto, WhatsApp, LinkedIn. No backend.
import { note } from '../state.js';

/** Copies text; reports through the given live region either way. */
export async function copyText(text, status, ok, fail) {
  try {
    await navigator.clipboard.writeText(text);
    note(status, ok);
    return true;
  } catch {
    note(status, fail, 'error');
    return false;
  }
}

export function download(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
}

export const mailto = (subject, body, to = '') => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const whatsapp = (text, number = '') => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
// LinkedIn has no prefill for direct messages; this opens the share box and the text is copied first.
export const linkedin = (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
