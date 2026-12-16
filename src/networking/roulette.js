import gsap from 'gsap';
import { esc } from '../render.js';
import { isStill } from '../state.js';
import { copyText } from './share.js';

const pick = (a, not) => { let x; do x = a[Math.floor(Math.random() * a.length)]; while (a.length > 1 && x === not); return x; };

/** Coffee roulette: two different backgrounds, a prompt, the agenda. The seats flip once per spin. */
export function initRoulette(site) {
  const spin = document.getElementById('spin'), again = document.getElementById('spin-again');
  if (!spin) return;
  const n = site.network, t = n.roulette, out = document.getElementById('roulette-out'), asked = document.getElementById('roulette-prompt'), copy = document.getElementById('spin-copy');
  const seats = [document.getElementById('seat-a'), document.getElementById('seat-b')];
  let last = '';

  spin.addEventListener('click', () => {
    const a = pick(n.backgrounds), b = pick(n.backgrounds, a), prompt = pick(n.prompts, last);
    last = prompt;
    const article = (w) => (/^[aeiou]/i.test(w) ? 'An' : 'A');
    seats[0].textContent = `${article(a.label)} ${a.label.toLowerCase()}`;
    seats[1].textContent = `${article(b.label).toLowerCase()} ${b.label.toLowerCase()}`;
    if (!isStill()) gsap.fromTo(seats, { rotateX: -90, opacity: 0 }, { rotateX: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: 'expo.out' });
    out.innerHTML = `<p class="sr-only">${esc(`${seats[0].textContent} ${t.meets} ${seats[1].textContent}.`)}</p>`;
    asked.textContent = prompt;
    out.append(Object.assign(document.createElement('p'), { className: 'sr-only', textContent: `${t.prompt}: ${prompt}` }));
    copy.hidden = again.hidden = false;
    spin.querySelector('span').textContent = t.respin;
    copy.dataset.text = `${seats[0].textContent} ${t.meets} ${seats[1].textContent}\n\n${t.prompt}: ${prompt}\n\n${t.agenda}:\n${n.agenda.map(([w, x]) => `${w}: ${x}`).join('\n')}`;
  });
  again.addEventListener('click', () => spin.click());
  copy.addEventListener('click', () => copyText(copy.dataset.text, document.getElementById('roulette-status'), t.copied, t.copyFail));
}
