import { esc, peerShape } from '../render.js';
import { bus, state, note } from '../state.js';
import { openTool } from './bench.js';
import { fillTemplate } from './match.js';
import { copyText, linkedin, mailto } from './share.js';

const withArticle = (s) => (s ? `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s[0].toLowerCase()}${s.slice(1)}` : '');

/** Warm intro composer: template per tone, filled from the form; the text stays editable. */
export function initIntro(site) {
  const form = document.getElementById('intro-form');
  if (!form) return;
  const n = site.network, t = n.intro, text = document.getElementById('intro-text'), status = document.getElementById('intro-status');
  // the card holds the visitor's name and role, so they are typed once
  const card = document.getElementById('card-form'), sign = document.getElementById('intro-sign');
  const myName = () => card.elements.name.value.trim();
  const me = () => card.elements.role.value.trim() || n.backgrounds.find((b) => b.id === n.audienceBackground[state.audience])?.label || '';
  const mail = () => { const a = document.getElementById('intro-mail'); a.href = mailto(t.subject, text.value); a.hidden = false; };
  let edited = false, signed = '';

  const peer = document.getElementById('intro-peer'), say = document.getElementById('intro-say');
  // the bubble is as tall as its message
  const fit = () => { text.style.height = 'auto'; if (text.scrollHeight) text.style.height = `${text.scrollHeight + 2}px`; };
  let shown = '', wait = 0;
  const recipient = () => {
    const v = form.to.value;
    if (v !== shown) {
      shown = v;
      const p = n.profiles.find((x) => x.id === v), bg = n.backgrounds.find((b) => `bg:${b.id}` === v);
      peer.innerHTML = p
        ? `<span class="peer__face">${peerShape(p.id)}</span><p><span class="tag">${esc(n.exampleLabel)}</span><b>${esc(p.role)}</b><span>${esc(site.cities.find((c) => c.id === p.city)?.name)}</span></p>`
        : `<span class="peer__face">${peerShape('p0')}</span><p><span class="tag">${esc(t.rolesGroup)}</span><b>${esc(bg?.label)}</b></p>`;
    }
    clearTimeout(wait);
    wait = setTimeout(() => { say.textContent = t.updated.replace('{who}', peer.querySelector('b').textContent); }, 900);
  };

  const write = () => {
    const tone = n.tones[form.tone.value];
    const v = form.to.value, who = v.startsWith('bg:') ? n.backgrounds.find((b) => `bg:${b.id}` === v)?.label : n.profiles.find((p) => p.id === v)?.role;
    signed = myName();
    const template = signed ? tone.text : tone.text.replace(/\s*\{name\}$/, '');
    text.value = fillTemplate(template, { to: t.greeting, role: withArticle(who), me: withArticle(me()), ask: form.ask.value, interest: form.interest.value, name: signed });
    edited = false;
    sign.hidden = !!signed;
    recipient();
    fit();
    mail();
  };
  // a hand-edited message keeps its words: only the signature line follows the card
  const resign = () => {
    if (!edited) return write();
    const name = myName();
    if (name === signed) return;
    const body = (signed && text.value.endsWith(signed) ? text.value.slice(0, -signed.length) : text.value).trimEnd();
    const gap = /\s\{name\}$/.exec(n.tones[form.tone.value].text)?.[0][0] ?? '\n';
    text.value = name ? `${body}${gap}${name}` : body;
    signed = name;
    sign.hidden = !!name;
    fit();
    mail();
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', (e) => e.preventDefault());
  text.addEventListener('input', () => { edited = true; fit(); mail(); });
  // re-measure whenever its width changes, which includes the tab being shown
  let width = 0;
  new ResizeObserver(([e]) => {
    if (e.contentRect.width === width) return;
    width = e.contentRect.width;
    requestAnimationFrame(fit);
  }).observe(text);
  card.addEventListener('input', resign);
  bus.addEventListener('audience', () => queueMicrotask(resign));
  write();
  document.getElementById('intro-add-name').addEventListener('click', () => {
    openTool('card');
    card.elements.name.focus({ preventScroll: true });
  });

  // an example profile anywhere on the page (the table, Find your people, booth results) opens the composer
  document.addEventListener('click', (e) => {
    const from = e.target.closest('[data-intro]');
    if (!from) return;
    form.to.value = from.dataset.intro;
    if (from.dataset.interest && !form.interest.value) form.interest.value = from.dataset.interest;
    openTool('intro');
    write();
    form.ask.focus({ preventScroll: true });
    note(status, t.filled);
  });

  document.getElementById('intro-copy').addEventListener('click', () => copyText(text.value, status, t.copied, t.copyFail));
  document.getElementById('intro-li').addEventListener('click', async () => {
    const tab = window.open(linkedin(location.origin + '/'), '_blank', 'noopener');
    await copyText(text.value, status, t.copiedLinkedin, t.copyFail);
    tab?.focus?.();
  });
}
