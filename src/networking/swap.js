import { note } from '../state.js';
import { esc } from '../render.js';
import { fillTemplate, skillSwaps } from './match.js';
import { copyText } from './share.js';

const join = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] || '');
const at = (i, n) => ((i + 0.5) / n) * 100;

/** Skill swap: your skills on one side, example profiles on the other, a line for every skill that pairs up. */
export function initSwap(site) {
  const out = document.getElementById('swap-out');
  if (!out) return;
  const n = site.network, t = n.swap, status = document.getElementById('swap-status'), say = document.getElementById('swap-say');
  const propose = document.getElementById('swap-propose'), box = document.querySelector('.swap__msg'), place = (id) => site.cities.find((c) => c.id === id)?.name;
  const picked = (k) => [...document.querySelectorAll(`[data-${k}][aria-pressed="true"]`)].map((b) => b.dataset[k]);
  let matches = [], chosen = null, seen = new Set();

  const render = () => {
    const teach = picked('teach'), learn = picked('learn');
    const ready = teach.length && learn.length;
    matches = ready ? skillSwaps(n.profiles, { teach, learn }) : [];
    if (!matches.some((m) => m.profile.id === chosen)) chosen = matches[0]?.profile.id ?? null;
    const skills = [...teach.map((s) => ({ s, side: 'teach' })), ...learn.map((s) => ({ s, side: 'learn' }))];
    const rows = Math.max(skills.length, 3), lines = [], now = new Set();
    skills.forEach(({ s, side }, i) => matches.forEach((m, j) => {
      if (!(side === 'teach' ? m.takes : m.gives).includes(s)) return;
      const key = `${side}|${s}|${m.profile.id}`, y1 = at(i, skills.length), y2 = at(j, matches.length);
      now.add(key);
      // only a line that was not there a moment ago draws itself
      lines.push(`<path class="swap__line swap__line--${side}${seen.has(key) ? '' : ' is-new'}${m.profile.id === chosen ? ' is-on' : ''}" pathLength="1" d="M40 ${y1} C49 ${y1} 45 ${y2} 54 ${y2}"/>`);
    }));
    seen = now;
    const people = matches.length
      ? matches.map((m, j) => `<li style="top:${at(j, matches.length)}%"><button type="button" class="graph__person" data-match="${m.profile.id}" aria-pressed="${m.profile.id === chosen}"><span class="tag">${esc(n.exampleLabel)}</span><b>${esc(m.profile.role)}</b><span>${esc(place(m.profile.city))}</span></button></li>`)
      : [0, 1, 2].map((j) => `<li style="top:${at(j, 3)}%"><span class="graph__person graph__person--empty">${esc(n.exampleLabel)}</span></li>`);
    out.innerHTML = `<div class="graph" style="--rows:${rows}">
      <ul class="graph__skills" aria-label="Your skills">${skills.length ? skills.map(({ s, side }, i) => `<li class="graph__skill graph__skill--${side}" style="top:${at(i, skills.length)}%">${esc(s)}<span class="sr-only">, ${side === 'teach' ? esc(t.teach) : esc(t.learn)}</span></li>`).join('') : `<li class="graph__skill graph__skill--empty" style="top:50%">${esc(t.yours)}</li>`}</ul>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>
      <ul class="graph__people">${people.join('')}</ul></div>`;
    say.textContent = !ready ? t.hint : !matches.length ? t.none
      : matches.map((m) => `${m.profile.role} teaches you ${join(m.gives)} and wants ${join(m.takes)}.`).join(' ');
    say.classList.toggle('is-said', matches.length > 0);
    if (ready && !matches.length) say.dataset.state = 'empty';
    else delete say.dataset.state;
    propose.disabled = !chosen;
  };
  const clear = () => { box.hidden = true; note(status, ''); };
  document.querySelector('.swap__pick').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    clear();
    render();
  });
  out.addEventListener('click', (e) => {
    const b = e.target.closest('[data-match]');
    if (!b) return;
    chosen = b.dataset.match;
    clear();
    render();
    out.querySelector(`[data-match="${chosen}"]`).focus();
  });
  propose.addEventListener('click', () => {
    const m = matches.find((x) => x.profile.id === chosen);
    if (!m) return;
    box.value = fillTemplate(t.message, { gives: join(m.takes), takes: join(m.gives) });
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest' });
    copyText(box.value, status, t.copied, t.copyFail);
  });
  render();
}
