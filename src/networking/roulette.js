import gsap from 'gsap';
import { esc } from '../render.js';
import { copyText } from './share.js';

const pick = (a, not) => { let x; do x = a[Math.floor(Math.random() * a.length)]; while (a.length > 1 && x === not); return x; };

/** Coffee roulette: two different backgrounds, a prompt, the agenda. The seats flip once per spin. */
export function initRoulette(site) {
  const spin = document.getElementById('spin');
  if (!spin) return;
  const n = site.network, t = n.roulette, out = document.getElementById('roulette-out'), copy = document.getElementById('spin-copy');
  const seats = [document.getElementById('seat-a'), document.getElementById('seat-b')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still');
  let last = '';

  spin.addEventListener('click', () => {
    const a = pick(n.backgrounds), b = pick(n.backgrounds, a), prompt = pick(n.prompts, last);
    last = prompt;
    const article = (w) => (/^[aeiou]/i.test(w) ? 'An' : 'A');
    seats[0].textContent = `${article(a.label)} ${a.label.toLowerCase()}`;
    seats[1].textContent = `${article(b.label).toLowerCase()} ${b.label.toLowerCase()}`;
    if (!still) gsap.fromTo(seats, { rotateX: -90, opacity: 0 }, { rotateX: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(1.6)' });
    out.innerHTML = `<p class="sr-only">${esc(`${seats[0].textContent} ${t.meets} ${seats[1].textContent}.`)}</p>
      <h3 class="label">${esc(t.prompt)}</h3><p class="roulette__prompt">${esc(prompt)}</p>
      <h3 class="label">${esc(t.agenda)}</h3><ol class="agenda">${n.agenda.map(([when, what]) => `<li><span>${esc(when)}</span>${esc(what)}</li>`).join('')}</ol>`;
    spin.textContent = t.respin;
    copy.hidden = false;
    copy.dataset.text = `${seats[0].textContent} ${t.meets} ${seats[1].textContent}\n\n${t.prompt}: ${prompt}\n\n${t.agenda}:\n${n.agenda.map(([w, x]) => `${w}: ${x}`).join('\n')}`;
  });
  copy.addEventListener('click', () => copyText(copy.dataset.text, document.getElementById('roulette-status'), t.copied, t.copyFail));
}
