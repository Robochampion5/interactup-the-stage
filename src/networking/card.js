import { bus, isStill, note, state, store } from '../state.js';
import { copyText, download } from './share.js';

const KEYS = ['name', 'role', 'help', 'seek', 'city'];

/** QR for a URL as a grid of dark modules, made in the browser. */
export async function qrModules(url) {
  const { default: qrcode } = await import('qrcode-generator');
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  return { n, dark: (r, c) => qr.isDark(r, c) };
}

/** Networking card: live preview that tilts toward the pointer, PNG download, plain-text copy, QR to this site. */
export function initCard(site) {
  const form = document.getElementById('card-form');
  if (!form) return;
  const c = site.network.card, card = document.getElementById('ncard'), status = document.getElementById('card-status');
  const url = location.origin + '/';
  let qr = null, loading = null;
  const needQr = () => (loading ||= qrModules(url).then((made) => { qr = made; document.getElementById('ncard-qr').innerHTML = svg(made); }));
  const near = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { near.disconnect(); needQr().catch(() => { loading = null; }); } }, { rootMargin: '600px' });
  near.observe(card);

  const saved = (() => { try { return JSON.parse(store.get('iu-card')) || {}; } catch { return {}; } })();
  const roles = Object.entries(site.audiences).filter(([k]) => k[0] !== '_').map(([, a]) => a.label);
  // the audience switcher fills the role; anything the visitor typed themselves is left alone
  const prefill = () => { if (!form.role.value || roles.includes(form.role.value)) form.role.value = site.audiences[state.audience].label; };
  KEYS.forEach((k) => { if (saved[k]) form[k].value = saved[k]; });
  const values = () => Object.fromEntries(KEYS.map((k) => [k, form[k].value.trim()]));
  const say = document.getElementById('card-say');
  let painted = false, wait = 0;
  const paint = () => {
    const v = values();
    card.querySelectorAll('[data-f]').forEach((el) => {
      const k = el.dataset.f;
      const next = v[k] || form[k].placeholder;
      if (painted && el.textContent !== next && !isStill()) el.animate([{ backgroundColor: 'rgb(255 178 63 / 0.35)' }, { backgroundColor: 'transparent' }], 700);
      el.textContent = next;
      el.classList.toggle('is-empty', !v[k]);
    });
    store.set('iu-card', JSON.stringify(v));
    clearTimeout(wait);
    if (painted) wait = setTimeout(() => { say.textContent = `${c.updated} ${[v.name, v.role, v.city].filter(Boolean).join(', ')}`; }, 900);
    painted = true;
  };

  form.addEventListener('input', (e) => { e.target.dataset.touched = '1'; paint(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  bus.addEventListener('audience', () => { prefill(); paint(); });
  prefill();
  paint();

  // tilt toward the pointer: shows the card is a physical thing you can hand over
  if (matchMedia('(hover: hover)').matches && !isStill()) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
      card.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 10}deg`);
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  }

  const text = () => {
    const v = values(), f = c.fields;
    return [v.name || f.name, [v.role, v.city].filter(Boolean).join(' · '), `${f.help}: ${v.help || '-'}`, `${f.seek}: ${v.seek || '-'}`, `Meet me on InteractUp: ${url}`].filter(Boolean).join('\n');
  };
  document.getElementById('card-copy').addEventListener('click', () => copyText(text(), status, c.copied, c.copyFail));
  document.getElementById('card-png').addEventListener('click', async () => {
    try {
      await needQr();
      download(await drawCard(values(), c, qr), 'interactup-card.png');
      note(status, c.downloaded);
    } catch {
      note(status, c.downloadFail, 'error');
    }
  });
}

const svg = ({ n, dark }) => {
  let d = '';
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (dark(r, col)) d += `M${col} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR code that opens InteractUp"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#F4ECE1"/><path d="${d}" fill="#0F0C0A"/></svg>`;
};

async function drawCard(v, c, qr) {
  await document.fonts.ready;
  const W = 1050, H = 600, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#1C1714'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#FFB23F'; g.lineWidth = 4; g.strokeRect(24, 24, W - 48, H - 48);
  g.fillStyle = '#FFB23F'; g.font = '400 34px Limelight, serif'; g.fillText('InteractUp', 64, 96);
  g.fillStyle = '#F4ECE1'; g.font = '800 72px "Big Shoulders Display Variable", sans-serif'; g.fillText(v.name || c.fields.name, 64, 190, 640);
  g.fillStyle = '#A89C8F'; g.font = '500 28px "Hanken Grotesk Variable", sans-serif'; g.fillText([v.role, v.city].filter(Boolean).join(' · '), 64, 240, 640);
  [[c.fields.help, v.help], [c.fields.seek, v.seek]].forEach(([k, val], i) => {
    const y = 330 + i * 110;
    g.fillStyle = '#FFB23F'; g.font = '600 22px "Hanken Grotesk Variable", sans-serif'; g.fillText(k.toUpperCase(), 64, y);
    g.fillStyle = '#F4ECE1'; g.font = '500 30px "Hanken Grotesk Variable", sans-serif'; g.fillText(val || '-', 64, y + 44, 620);
  });
  const size = 260, cell = size / (qr.n + 4), x0 = W - 64 - size, y0 = 150;
  g.fillStyle = '#F4ECE1'; g.fillRect(x0, y0, size, size);
  g.fillStyle = '#0F0C0A';
  for (let r = 0; r < qr.n; r++) for (let col = 0; col < qr.n; col++) if (qr.dark(r, col)) g.fillRect(x0 + (col + 2) * cell, y0 + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
  g.fillStyle = '#A89C8F'; g.font = '500 20px "Hanken Grotesk Variable", sans-serif'; g.textAlign = 'center'; g.fillText(c.scan, x0 + size / 2, y0 + size + 36);
  return cv.toDataURL('image/png');
}
