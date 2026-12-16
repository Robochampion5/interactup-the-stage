// Motion for the sub-pages: cards that rise in as they are scrolled to, and counting figures. All decoration: nothing here carries content, and reduced motion skips it.
import gsap from 'gsap';

const CARDS = '.deck :is(.rows > li, .tickets > *, .kv > div, .quotes > li, .members li, .gallery li, .asks li, .figures div, .outcomes li, .spot, .collab li, .arena__tiers li, .faq details), .portal .rows > li';

function count(el) {
  const m = el.textContent.match(/^([\d,]{2,})(.*)$/);
  if (!m) return;
  const full = el.textContent, end = +m[1].replace(/,/g, ''), o = { v: 0 };
  gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US') + m[2]; }, onComplete: () => { el.textContent = full; } });
}

/** Section heading beside its content, so long pages read as chapters. */
function split() {
  document.querySelectorAll('body[data-page="immersion.html"] .deck:not(#portal) > .panel').forEach((panel) => {
    const head = document.createElement('div'), body = document.createElement('div');
    head.className = 'split__head'; body.className = 'split__body';
    const top = [];
    for (const el of panel.children) if (el.matches('.eyebrow, .panel__title, .panel__sub')) top.push(el);
    if (!top.length) return;
    body.append(...[...panel.children].filter((el) => !top.includes(el)));
    head.append(...top);
    panel.append(head, body);
    panel.classList.add('split');
  });
}

export function initFx() {
  split();
  // the footer switch also stills these (WCAG 2.3.3)
  let off = false;
  try { off = localStorage.getItem('iu-3d') === 'off'; } catch { /* storage blocked */ }
  if (off || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('still');
    return;
  }
  const io = new IntersectionObserver((entries) => {
    let n = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--d', `${n++ * 70}ms`);
      e.target.classList.add('in');
      e.target.querySelectorAll('.figures:not(.figures--two) dd, dd:first-child').forEach((d) => d.closest('.figures:not(.figures--two)') && count(d));
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll(CARDS).forEach((el) => { el.classList.add('rv'); io.observe(el); });

  // the learning-cycle timeline fills as you pass it
  const line = document.querySelector('.split .rows--num');
  if (line) {
    const fill = () => {
      const r = line.getBoundingClientRect();
      line.style.setProperty('--fill', Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height)).toFixed(3));
    };
    addEventListener('scroll', fill, { passive: true });
    fill();
  }
}
