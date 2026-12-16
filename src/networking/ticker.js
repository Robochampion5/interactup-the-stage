import { fillTemplate } from './match.js';

/** Sample activity: one made-up line at a time from the example profiles, with a pause button. Still under reduced motion. */
export function initTicker(site) {
  const line = document.getElementById('ticker-line');
  if (!line) return;
  const n = site.network, t = n.ticker, btn = document.getElementById('ticker-btn');
  const lines = n.profiles.flatMap((p) => p.seeks.map((g) => fillTemplate(t.line, {
    who: `${/^[aeiou]/i.test(p.role) ? 'An' : 'A'} ${p.role[0].toLowerCase()}${p.role.slice(1)}`,
    city: site.cities.find((c) => c.id === p.city).name,
    want: n.goals.find((x) => x.id === g).want,
  })));
  let i = 0, timer = null, held = false;
  const show = () => { if (!held) line.textContent = lines[i++ % lines.length]; };
  const play = (on) => {
    clearInterval(timer);
    timer = on ? setInterval(show, 4000) : null;
    btn.setAttribute('aria-pressed', String(!on));
    btn.textContent = on ? t.pause : t.play;
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still');
  show();
  btn.addEventListener('click', () => play(!timer));
  play(!still);
  // pointer or focus on the line holds it, so it can be read
  const box = btn.parentElement;
  box.addEventListener('pointerenter', () => { held = true; });
  box.addEventListener('pointerleave', () => { held = false; });
  box.addEventListener('focusin', () => { held = true; });
  box.addEventListener('focusout', () => { held = false; });
}
