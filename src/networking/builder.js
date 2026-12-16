import { esc } from '../render.js';
import { copyText, mailto, whatsapp } from './share.js';

/** Builds the text of a chapter request or partnership brief from its form. Pure; tested. */
export function buildDoc(b, values) {
  const v = (k) => (Array.isArray(values[k]) ? values[k].join(', ') : values[k]) || '-';
  const rows = b.lines.map(([label, k]) => [label, v(k)]);
  const extra = b.goalLines?.[values.goal];
  return { rows, extra, text: [...rows.map(([l, x]) => `${l}: ${x}`), '', ...(extra ? [extra, ''] : []), b.close].join('\n') };
}

const read = (form, b) => Object.fromEntries(b.fields.map((f) => [f.name, f.type === 'check' ? [...form.querySelectorAll(`[name="${f.name}"]:checked`)].map((i) => i.value) : (form.elements[f.name].value || '').trim()]));

/** Every [data-builder] form: the preview, copy, email and (chapter) WhatsApp links follow each change. */
export function initBuilders(site) {
  document.querySelectorAll('[data-builder]').forEach((form) => {
    const b = site.builders[form.dataset.builder], wrap = form.closest('.bench__panel');
    const doc = wrap.querySelector('.doc'), status = wrap.querySelector('[data-status]');
    let text = '';
    const paint = () => {
      const d = buildDoc(b, read(form, b));
      text = d.text;
      doc.innerHTML = `<h3>${esc(b.subject)}</h3><dl>${d.rows.map(([l, x]) => `<div><dt>${esc(l)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>${d.extra ? `<p>${esc(d.extra)}</p>` : ''}<p>${esc(b.close)}</p>`;
      const mail = wrap.querySelector('[data-mail]');
      mail.href = mailto(b.subject, text);
      mail.hidden = false; // shown only once it has an address to open
      const final = wrap.querySelector('[data-final]');
      if (final) final.href = whatsapp(text, site.links.teamNumber); // the official college collab chat
    };
    form.addEventListener('input', paint);
    form.addEventListener('change', paint);
    form.addEventListener('submit', (e) => e.preventDefault());
    wrap.querySelector('[data-copy]').addEventListener('click', () => copyText(text, status, b.copied, b.copyFail));
    paint();
  });
}
