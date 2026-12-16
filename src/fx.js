// Motion for the sub-pages: a live backdrop, a title ribbon, cards that rise in and follow the cursor,
// counting figures. All decoration: nothing here carries content, and reduced motion skips it.
import gsap from 'gsap';

const TAU = Math.PI * 2;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

/** Page themes. Each returns a draw(ctx, w, h, t). */
const motifs = {
  // campuses / members wired together, with pulses running the wires
  network() {
    const n = Array.from({ length: 38 }, () => ({ x: rnd(), y: rnd(), a: rnd(TAU), s: rnd(0.02, 0.008) }));
    return (g, w, h, t) => {
      const p = n.map((d) => ({ x: (d.x + Math.cos(d.a + t * d.s * 6) * 0.04) * w, y: (d.y + Math.sin(d.a + t * d.s * 7) * 0.05) * h }));
      for (let i = 0; i < p.length; i++) {
        for (let j = i + 1; j < p.length; j++) {
          const dist = Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y);
          if (dist > 230) continue;
          g.strokeStyle = `rgba(255,178,63,${(1 - dist / 230) * 0.32})`;
          g.beginPath(); g.moveTo(p[i].x, p[i].y); g.lineTo(p[j].x, p[j].y); g.stroke();
          if ((i * 7 + j) % 11 === 0) {
            const k = (t * 0.45 + i * 0.13) % 1;
            dot(g, p[i].x + (p[j].x - p[i].x) * k, p[i].y + (p[j].y - p[i].y) * k, 3, 'rgba(255,220,160,0.95)');
          }
        }
        dot(g, p[i].x, p[i].y, 2.4, 'rgba(255,178,63,0.8)');
      }
    };
  },
  // a voice carrying across the house
  waves() {
    return (g, w, h, t) => {
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = `rgba(255,178,63,${0.3 - k * 0.055})`;
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const env = Math.sin((x / w) * Math.PI);
          const y = h * (0.78 - k * 0.04) + Math.sin(x * 0.011 + t * (1.6 + k * 0.3) + k) * 46 * env + Math.sin(x * 0.027 - t * 2.1) * 14 * env;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
    };
  },
  // circles of people turning
  rings() {
    return (g, w, h, t) => {
      [[0.86, 0.3, 190, 1], [0.1, 0.72, 140, -1]].forEach(([cx, cy, r, dir]) => {
        for (let k = 0; k < 3; k++) {
          const rr = r - k * 44;
          g.strokeStyle = 'rgba(255,178,63,0.2)';
          g.beginPath(); g.arc(cx * w, cy * h, rr, 0, TAU); g.stroke();
          for (let i = 0; i < 4 + k; i++) {
            const a = (i / (4 + k)) * TAU + t * dir * (0.16 + k * 0.09);
            dot(g, cx * w + Math.cos(a) * rr, cy * h + Math.sin(a) * rr, 4, 'rgba(255,198,110,0.85)');
          }
        }
      });
    };
  },
  // things taking off
  rise() {
    const s = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), v: rnd(0.11, 0.03), r: rnd(3, 1), sway: rnd(TAU) }));
    return (g, w, h, t) => s.forEach((p) => {
      const y = (((p.y - t * p.v) % 1) + 1) % 1;
      const x = p.x * w + Math.sin(t + p.sway) * 18;
      const tail = g.createLinearGradient(x, y * h, x, y * h + 90 * p.v * 10);
      tail.addColorStop(0, 'rgba(255,190,90,0.7)'); tail.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = tail; g.fillRect(x - p.r / 2, y * h, p.r, 90 * p.v * 10);
      dot(g, x, y * h, p.r, 'rgba(255,225,170,0.95)');
    });
  },
};
function dot(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

const THEME = { immersion: 'network', impact: 'network', nutrients: 'network', startup: 'rise', streak: 'rise', matchmaker: 'rings', committee: 'rings', announcements: 'waves', gallery: 'waves' };

function backdrop(kind) {
  const c = document.createElement('canvas');
  c.className = 'fx';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const g = c.getContext('2d');
  const draw = motifs[kind]();
  let w = 0, h = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * d; c.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  addEventListener('resize', size);
  gsap.ticker.add((t) => {
    if (document.hidden) return;
    g.clearRect(0, 0, w, h);
    // two follow-spots sweeping from the rig
    [[0.18, 0.31, 0], [0.82, 0.23, 2.4]].forEach(([x, speed, phase]) => {
      const end = w * (0.5 + Math.sin(t * speed + phase) * 0.42);
      const beam = g.createLinearGradient(w * x, 0, end, h);
      beam.addColorStop(0, 'rgba(255,190,100,0.2)'); beam.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = beam;
      g.beginPath(); g.moveTo(w * x - 8, -10); g.lineTo(end + 170, h); g.lineTo(end - 170, h); g.closePath(); g.fill();
    });
    g.lineWidth = 1.2;
    draw(g, w, h, t);
  });
}

/** The page's own card titles, scrolling past under the heading. */
function ribbon() {
  const stage = document.querySelector('.page .act__pin');
  const names = [...new Set([...document.querySelectorAll('main .deck :is(h4, .arena__tiers strong, .rows h2)')].map((e) => e.textContent.trim()))].slice(0, 14);
  if (!stage || names.length < 3) return;
  const row = '<span></span>'.repeat(names.length);
  const el = document.createElement('div');
  el.className = 'ribbon';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="ribbon__run">${row}${row}</div>`;
  el.querySelectorAll('span').forEach((s, i) => { s.textContent = names[i % names.length]; });
  stage.after(el);
}

const CARDS = '.deck :is(.rows > li, .tickets > *, .kv > div, .quotes > li, .members li, .gallery li, .asks li, .figures div, .outcomes li, .spot, .collab li, .arena__tiers li, .faq details, .panel > .panel__title), .portal .rows > li';

function count(el) {
  const m = el.textContent.match(/^([\d,]{2,})(.*)$/);
  if (!m) return;
  const full = el.textContent, end = +m[1].replace(/,/g, ''), o = { v: 0 };
  gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US') + m[2]; }, onComplete: () => { el.textContent = full; } });
}

/** Section heading beside its content, so long pages read as chapters. */
function split() {
  document.querySelectorAll('body[data-page="immersion.html"] .deck > .panel').forEach((panel) => {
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
  const page = document.body.dataset.page.replace('.html', '');
  split();
  // the footer switch is also the pause control for every looping animation (WCAG 2.2.2)
  let off = false;
  try { off = localStorage.getItem('iu-3d') === 'off'; } catch { /* storage blocked */ }
  if (off || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('still');
    return;
  }
  if (THEME[page]) { backdrop(THEME[page]); ribbon(); }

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

  // a soft lamp that follows the cursor across a card
  addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.rows > li, .tickets > *, .quotes > li, .kv > div, .collab .choice, .arena__tiers li');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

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
