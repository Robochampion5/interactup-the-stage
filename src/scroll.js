import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

/**
 * One loop for the page: gsap.ticker drives Lenis, ScrollTrigger and (later) the 3D render.
 * Returns live scroll readings for the camera:
 *  f        fractional act index, 0 at the hero, +1 as each next act's top travels from viewport bottom to top
 *  local[i] progress through act i (its top at viewport top → its bottom at viewport top)
 */
export function startScroll(acts, onAct, fixed) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Sub-pages hold the camera at their own act; page scroll drives that act's progress.
  if (fixed != null) {
    const page = ScrollTrigger.create({ trigger: acts[0], start: 'top top', end: 'bottom bottom' });
    onAct(fixed);
    return { f: fixed, local: (i) => (i === fixed ? page.progress : +(i < fixed)) };
  }
  const travel = acts.map((el, i) => (i ? ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top' }) : null));
  const local = acts.map((el) => ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom top' }));
  acts.forEach((el, i) =>
    ScrollTrigger.create({ trigger: el, start: 'top center', end: 'bottom center', onToggle: (s) => s.isActive && onAct(i) }),
  );
  return {
    get f() { return travel.reduce((sum, st) => sum + (st ? st.progress : 0), 0); },
    local: (i) => local[i].progress,
  };
}

export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView();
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
