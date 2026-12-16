import { state, store } from '../state.js';
import { fillTemplate } from './match.js';
import { copyText, linkedin, mailto } from './share.js';

const withArticle = (s) => (s ? `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s[0].toLowerCase()}${s.slice(1)}` : '');

/** Warm intro composer: template per tone, filled from the form; the text stays editable. */
export function initIntro(site) {
  const form = document.getElementById('intro-form');
  if (!form) return;
  const n = site.network, t = n.intro, text = document.getElementById('intro-text'), status = document.getElementById('intro-status');
  const to = new URLSearchParams(location.search).get('to'); // from Find your people's "Write them an intro"
  if (to && n.profiles.some((p) => p.id === to)) form.to.value = to;
  const card = (() => { try { return JSON.parse(store.get('iu-card')) || {}; } catch { return {}; } })();
  if (card.name) form.name.value = card.name;
  const me = () => card.role || n.backgrounds.find((b) => b.id === n.audienceBackground[state.audience])?.label || '';

  const write = () => {
    const tone = n.tones[form.tone.value];
    const v = form.to.value, who = v.startsWith('bg:') ? n.backgrounds.find((b) => `bg:${b.id}` === v)?.label : n.profiles.find((p) => p.id === v)?.role;
    text.value = fillTemplate(tone.text, { to: t.greeting, role: withArticle(who), me: withArticle(me()), ask: form.ask.value, interest: form.interest.value, name: form.name.value });
    document.getElementById('intro-mail').href = mailto(t.subject, text.value);
  };
  form.addEventListener('input', write);
  form.addEventListener('submit', (e) => e.preventDefault());
  text.addEventListener('input', () => { document.getElementById('intro-mail').href = mailto(t.subject, text.value); });
  write();

  document.getElementById('intro-copy').addEventListener('click', () => copyText(text.value, status, t.copied, t.copyFail));
  document.getElementById('intro-li').addEventListener('click', async () => {
    const tab = window.open(linkedin(location.origin + '/'), '_blank', 'noopener');
    await copyText(text.value, status, t.copiedLinkedin, t.copyFail);
    tab?.focus?.();
  });
}
