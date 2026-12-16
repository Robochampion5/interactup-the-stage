import gsap from 'gsap';

/** Pitch readiness: ticks → percentage, a ring that fills and a number that counts to it. */
export function initPitch(site) {
  const list = document.querySelector('.pitch__list');
  if (!list) return;
  const p = site.pitchCheck, num = document.getElementById('pitch-num'), say = document.getElementById('pitch-say');
  const arc = document.querySelector('.pitch__arc'), still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still');
  const shown = { v: 0 };
  list.addEventListener('change', () => {
    const boxes = list.querySelectorAll('input'), pct = Math.round(([...boxes].filter((b) => b.checked).length / boxes.length) * 100);
    say.textContent = p.levels.findLast(([min]) => pct >= min)[1];
    const draw = () => { num.textContent = Math.round(shown.v); arc.style.strokeDashoffset = 100 - shown.v; };
    if (still) { shown.v = pct; draw(); return; }
    gsap.to(shown, { v: pct, duration: 0.6, ease: 'power2.out', onUpdate: draw, overwrite: true });
  });
}
