import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { isStill } from './state.js';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

/**
 * One loop for the page: gsap.ticker drives Lenis, ScrollTrigger and (later) the 3D render.
 * Returns live scroll readings for the camera:
 *  f        fractional stop index, 0 at the hero, +1 as each next stop's top travels from viewport bottom to top
 *  local[i] progress through stop i (its top at viewport top → its bottom at viewport top)
 */
export function startScroll(stops, fixed) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Sub-pages hold the camera at their own section; page scroll drives that section's progress.
  if (fixed != null) {
    const page = ScrollTrigger.create({ trigger: stops[0], start: 'top top', end: 'bottom bottom' });
    const local = (i) => (i === fixed ? page.progress : +(i < fixed));
    return { f: fixed, seg: { a: fixed, b: fixed, t: 0 }, local, pinned: () => pinProgress(stops[0]) };
  }
  const num = stops.map((el) => +el.dataset.cam);
  const travel = stops.map((el, i) => (i ? ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top' }) : null));
  const local = Object.fromEntries(stops.map((el, i) => [num[i], ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom top' })]));
  const f = () => travel.reduce((sum, st, i) => sum + (st ? st.progress * (num[i] - num[i - 1]) : 0), num[0]);
  return {
    get f() { return f(); },
    local: (i) => local[i]?.progress ?? +(i < f()),
    // the two stops the camera is flying between: it goes straight there, past none of the others
    get seg() {
      const i = travel.findLastIndex((st) => st && st.progress > 0);
      return i < 0 ? { a: num[0], b: num[0], t: 0 } : { a: num[i - 1], b: num[i], t: travel[i].progress };
    },
    pinned: (n) => pinProgress(stops[num.indexOf(n)]),
  };
}

/** 0 to 1 while an stop's title stays stuck on screen */
function pinProgress(stop) {
  const pin = stop?.firstElementChild;
  if (!pin) return 0;
  return Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / Math.max(1, pin.offsetHeight - innerHeight)));
}

export function scrollToTarget(target, offset = 0) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset });
}

/** Scroll to a pixel offset: through Lenis when it runs, instantly when motion is off. */
export function scrollToY(y, immediate = false) {
  const jump = immediate || isStill();
  if (lenis) lenis.scrollTo(y, { immediate: jump, duration: 1.2, force: true });
  else window.scrollTo({ top: y, behavior: jump ? 'instant' : 'smooth' });
}

/** In-page links glide through Lenis instead of jumping. */
export function wireAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el);
    history.replaceState(null, '', a.getAttribute('href'));
  });
}
