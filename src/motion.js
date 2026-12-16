import gsap from 'gsap';
import { isStill } from './state.js';

const CARDS = '.deck :is(.rows > li, .programme__list li, .quotes > li, .kv > div, .tickets > *, .asks a, .collab .choice, .arena__tiers li, .outcomes li, .gallery li, .members li, .person, .pitch__item)';
const TILT = 6; // degrees at the card's edge

/**
 * Pointer response: the card under the cursor leans toward it and catches the light, and a small
 * constellation trails the cursor across the background. Fine pointers only; off when motion is off.
 */
export function initMotion() {
  if (isStill() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let hot = null;
  const cool = () => { hot?.classList.remove('is-hot'); hot = null; };
  addEventListener('pointermove', (e) => {
    spark(e.clientX, e.clientY);
    let card = e.target.closest?.(CARDS);
    // a card being read or typed in stays put
    if (card?.matches(':focus-within') || card?.querySelector('.more-body:not([hidden])')) card = null;
    if (card !== hot) { cool(); hot = card; hot?.classList.add('is-hot'); }
    if (!hot) return;
    const r = hot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    // wide cards lean less, so their edges move as far as a small card's
    const k = Math.min(1, 280 / r.width);
    hot.style.setProperty('--ry', `${((x - 0.5) * TILT * 2 * k).toFixed(2)}deg`);
    hot.style.setProperty('--rx', `${((0.5 - y) * TILT * 2 * k).toFixed(2)}deg`);
    hot.style.setProperty('--mx', `${e.clientX - r.left}px`);
    hot.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', cool);
  document.documentElement.classList.add('lively');

  // the trail: dots that drift and fade, joined to their neighbours; draws only while any are alive
  const canvas = document.createElement('canvas');
  canvas.className = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const g = canvas.getContext('2d');
  const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  size();
  addEventListener('resize', size);
  let dots = [], running = false, last = [0, 0];

  function spark(x, y) {
    if (Math.hypot(x - last[0], y - last[1]) < 22) return;
    last = [x, y];
    dots.push({ x, y, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, life: 1 });
    if (dots.length > 48) dots.shift();
    if (!running) { running = true; gsap.ticker.add(draw); } // the page's one loop
  }

  function draw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    dots = dots.filter((d) => (d.life -= 0.012) > 0);
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      a.x += a.vx; a.y += a.vy;
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist > 90) continue;
        g.strokeStyle = `rgba(255,178,63,${(1 - dist / 90) * Math.min(a.life, b.life) * 0.45})`;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      }
      g.fillStyle = `rgba(255,190,100,${a.life * 0.8})`;
      g.beginPath(); g.arc(a.x, a.y, 1 + a.life * 1.6, 0, 7); g.fill();
    }
    if (!dots.length) { running = false; gsap.ticker.remove(draw); }
  }
}
