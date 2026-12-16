import * as THREE from 'three';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const range = (v, a, b) => clamp((v - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
/** Frame-rate independent ease toward a target. */
export const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

export const C = { tungsten: 0xffb23f, ink: 0x0f0c0a, rigging: 0x3b322b, dust: 0xa89c8f, house: 0xf4ece1, velvet: 0x8a2a22 };

export function canvasTexture(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const glowTexture = () =>
  canvasTexture(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,200,120,1)');
    r.addColorStop(0.35, 'rgba(255,178,63,0.35)');
    r.addColorStop(1, 'rgba(255,178,63,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });

const v = new THREE.Vector3();
/** World point to CSS pixels inside the canvas; z > 1 means behind the camera. */
export function toScreen(point, camera, w, h) {
  v.copy(point).project(camera);
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, on: v.z < 1 };
}

/** Write projected positions onto absolutely placed buttons inside `container`. */
export function placeLabels(container, items, camera, w, h, avoid) {
  const rect = container.getBoundingClientRect();
  const keep = avoid?.getBoundingClientRect(); // labels hide rather than sit on the section's text
  const edge = document.getElementById('stage').getBoundingClientRect().left;
  for (const { el, point, show = true, width, height, flip, at } of items) {
    const p = toScreen(point, camera, w, h);
    if (at) Object.assign(p, at); // caller worked out the exact screen corner
    const x = p.x + edge; // the canvas starts after the sidebar; the rects below are viewport coordinates
    const onText = keep && x > keep.left - 6 && x < keep.right + 24 && p.y > keep.top - 24 && p.y < keep.bottom + 24;
    const visible = show && p.on && !onText;
    if (flip) el.classList.toggle('city--left', el.dataset.side === 'left' || x - rect.left > rect.width - 130);
    el.style.setProperty('--dx', visible ? `${(x - rect.left).toFixed(1)}px` : '-9999px');
    el.style.setProperty('--dy', `${(p.y - rect.top).toFixed(1)}px`);
    if (width) el.style.setProperty('--dw', `${width}px`);
    if (height) el.style.setProperty('--dh', `${height}px`);
  }
  container.classList.add('is-projected');
}
