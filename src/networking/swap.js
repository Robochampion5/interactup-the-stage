import { esc } from '../render.js';
import { fillTemplate, skillSwaps } from './match.js';
import { copyText } from './share.js';

const join = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] || '');

/** Skill swap board: two chip pickers; each two-way match draws lines between the skills that pair up. */
export function initSwap(site) {
  const out = document.getElementById('swap-out');
  if (!out) return;
  const n = site.network, t = n.swap, status = document.getElementById('swap-status'), place = (id) => site.cities.find((c) => c.id === id)?.name;
  const picked = (k) => [...document.querySelectorAll(`[data-${k}][aria-pressed="true"]`)].map((b) => b.dataset[k]);
  const pair = (a, b, label) => `<li class="swap__pair"><span class="chip is-lit">${esc(a)}</span><span class="swap__line" aria-hidden="true"></span><span class="chip is-lit">${esc(b)}</span><span class="sr-only">${esc(label)}</span></li>`;

  const render = () => {
    const teach = picked('teach'), learn = picked('learn');
    if (!teach.length || !learn.length) { out.innerHTML = `<p class="fine">${esc(t.hint)}</p>`; return; }
    const matches = skillSwaps(n.profiles, { teach, learn });
    out.innerHTML = matches.length ? `<ul class="swap__list">${matches.map(({ profile: p, gives, takes }) => `
      <li class="person swap__match"><p class="tag">${esc(n.exampleLabel)}</p><h4>${esc(p.role)}</h4><p class="fine">${esc(place(p.city))}</p>
        <p class="label">${esc(t.theyTeach)}</p><ul>${gives.map((g) => pair(g, 'You', `${p.role} teaches you ${g}`)).join('')}</ul>
        <p class="label">${esc(t.youTeach)}</p><ul>${takes.map((g) => pair('You', g, `You teach ${p.role} ${g}`)).join('')}</ul>
        <button type="button" class="btn btn--small" data-propose="${p.id}" data-gives="${esc(takes.join('|'))}" data-takes="${esc(gives.join('|'))}">${esc(t.propose)}</button></li>`).join('')}</ul>`
      : `<p>${esc(t.none)}</p>`;
  };
  document.querySelector('.swap__pick').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    render();
  });
  out.addEventListener('click', (e) => {
    const b = e.target.closest('[data-propose]');
    if (!b) return;
    const msg = fillTemplate(t.message, { gives: join(b.dataset.gives.split('|')), takes: join(b.dataset.takes.split('|')) });
    const li = b.closest('li.swap__match');
    let box = li.querySelector('textarea');
    if (!box) { li.insertAdjacentHTML('beforeend', `<textarea class="swap__msg" rows="7" aria-label="${esc(t.messageLabel)}"></textarea>`); box = li.querySelector('textarea'); }
    box.value = msg;
    copyText(msg, status, t.copied, t.copyFail);
  });
}
