import { scrollToTarget } from '../scroll.js';
import { bus, state } from '../state.js';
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
  const mail = () => { document.getElementById('intro-mail').href = mailto(t.subject, text.value); };
  let edited = false, signed = '';

  const write = () => {
    const tone = n.tones[form.tone.value];
    const v = form.to.value, who = v.startsWith('bg:') ? n.backgrounds.find((b) => `bg:${b.id}` === v)?.label : n.profiles.find((p) => p.id === v)?.role;
    signed = myName();
    const template = signed ? tone.text : tone.text.replace(/\s*\{name\}$/, '');
    text.value = fillTemplate(template, { to: t.greeting, role: withArticle(who), me: withArticle(me()), ask: form.ask.value, interest: form.interest.value, name: signed });
    edited = false;
    sign.hidden = !!signed;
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
    mail();
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', (e) => e.preventDefault());
  text.addEventListener('input', () => { edited = true; mail(); });
  card.addEventListener('input', resign);
  bus.addEventListener('audience', () => queueMicrotask(resign));
  write();
  document.getElementById('intro-add-name').addEventListener('click', () => {
    scrollToTarget('#card');
    card.elements.name.focus({ preventScroll: true });
  });

  // "Write them an intro" on an example profile (Find your people, booth results) fills the composer here
  document.addEventListener('click', (e) => {
    const to = e.target.closest('[data-intro]')?.dataset.intro;
    if (!to) return;
    form.to.value = to;
    write();
    form.ask.focus({ preventScroll: true });
    scrollToTarget('#intro');
    status.textContent = t.filled;
  });

  document.getElementById('intro-copy').addEventListener('click', () => copyText(text.value, status, t.copied, t.copyFail));
  document.getElementById('intro-li').addEventListener('click', async () => {
    const tab = window.open(linkedin(location.origin + '/'), '_blank', 'noopener');
    await copyText(text.value, status, t.copiedLinkedin, t.copyFail);
    tab?.focus?.();
  });
}
