// The page-position rail: one dot per section, an amber thumb that follows the scroll. It never
// touches wheel or touch scrolling; it only reads scrollY and scrolls when asked to.
import { scrollToY } from '../scroll.js';

/** Piecewise-linear map through [from, to] points sorted by `from`. */
export function interpolate(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [a, p] = points[i - 1], [b, q] = points[i];
    if (x <= b) return b === a ? q : p + ((x - a) / (b - a)) * (q - p);
  }
  return points.at(-1)[1];
}

/** data-rail names a section; pages without any use their main heading and panel headings. */
function findSections() {
  const marked = [...document.querySelectorAll('[data-rail]')].map((el) => ({ el, name: el.dataset.rail }));
  if (marked.length > 2) return marked;
  const out = [];
  document.querySelectorAll('main > section, main .deck > *, #portal').forEach((el) => {
    const h = el.matches('main > section') ? el.querySelector('h1') : el.querySelector('h2, h3');
    const name = el.dataset.rail || h?.textContent.trim();
    if (name && !out.some((s) => s.name === name)) out.push({ el, name });
  });
  return out;
}

export function initSideScroller() {
  const sections = findSections();
  if (sections.length < 2) return;
  const root = document.documentElement, n = sections.length;
  const nav = document.createElement('nav');
  nav.className = 'rail';
  nav.setAttribute('aria-label', 'Page sections');
  nav.innerHTML = `<div class="rail__body" style="--n:${n}"><div class="rail__track"></div>
    <ol>${sections.map((s, i) => `<li><button type="button" data-i="${i}"><span class="rail__label"></span></button></li>`).join('')}</ol>
    <div class="rail__thumb" role="scrollbar" tabindex="0" aria-controls="main" aria-orientation="vertical" aria-label="Page position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div></div>`;
  document.body.append(nav);
  root.classList.add('railed');
  const body = nav.querySelector('.rail__body'), thumb = nav.querySelector('.rail__thumb'), dots = [...nav.querySelectorAll('button')];
  dots.forEach((b, i) => { b.setAttribute('aria-label', sections[i].name); b.firstChild.textContent = sections[i].name; });

  let tops = [], max = 1, points = [], queued = false, current = -1;
  const paint = () => {
    queued = false;
    const y = window.scrollY, t = interpolate(points, y);
    body.style.setProperty('--t', t.toFixed(4));
    thumb.setAttribute('aria-valuenow', Math.round((Math.min(y, max) / max) * 100));
    // a section is current once its top is in the upper part of the screen; the end of the page is the last one
    let i = y >= max - 2 ? n - 1 : tops.findLastIndex((top) => top <= y + innerHeight * 0.4);
    i = Math.max(0, i);
    if (i === current) return;
    current = i;
    dots.forEach((b, j) => { b.toggleAttribute('aria-current', j === i); if (j === i) b.setAttribute('aria-current', 'true'); b.tabIndex = j === i ? 0 : -1; });
    thumb.setAttribute('aria-valuetext', sections[i].name);
  };
  const queue = () => queued || ((queued = true), requestAnimationFrame(paint));
  // offsets are measured only when the page changes size, never inside the scroll handler
  const measure = () => {
    max = Math.max(1, root.scrollHeight - innerHeight);
    tops = sections.map((s) => s.el.getBoundingClientRect().top + window.scrollY);
    points = tops.map((top, i) => [i ? Math.min(top, max) : 0, i / (n - 1)]);
    if (points.at(-1)[0] < max) points.push([max, 1]);
    queue();
  };
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  addEventListener('scroll', queue, { passive: true });
  measure();

  // the header covers the top of the page on phones, so a jump stops just under it
  const go = (i, immediate) => {
    measure();
    const bar = document.querySelector('.bar');
    const under = bar && bar.offsetWidth > innerWidth / 2 ? bar.offsetHeight : 0;
    scrollToY(i ? Math.min(max, tops[i] - under) : 0, immediate);
  };
  const scrollAt = (clientY) => {
    const a = dots[0].getBoundingClientRect(), b = dots[n - 1].getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientY - a.top - a.height / 2) / (b.top - a.top || 1)));
    return t >= 1 ? max : interpolate(points.map(([y, p]) => [p, y]), t);
  };

  nav.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) go(+b.dataset.i); });
  dots.forEach((b, i) => b.addEventListener('keydown', (e) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    dots[Math.min(n - 1, Math.max(0, to))].focus();
  }));
  thumb.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 80, ArrowUp: -80, PageDown: innerHeight * 0.9, PageUp: -innerHeight * 0.9, Home: -max, End: max }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    scrollToY(Math.min(max, Math.max(0, window.scrollY + step)), true);
  });
  // drag the thumb, or press the bare track to glide there
  let dragging = false;
  body.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button')) return;
    if (e.target !== thumb) return scrollToY(scrollAt(e.clientY));
    e.preventDefault();
    dragging = true;
    thumb.setPointerCapture(e.pointerId);
  });
  thumb.addEventListener('pointermove', (e) => dragging && scrollToY(scrollAt(e.clientY), true));
  const drop = () => { dragging = false; };
  thumb.addEventListener('pointerup', drop);
  thumb.addEventListener('pointercancel', drop);

  // the on-screen keyboard shrinks the visual viewport: the rail gets out of its way
  window.visualViewport?.addEventListener('resize', () => root.classList.toggle('kb-open', window.visualViewport.height < innerHeight * 0.75));
}
