import * as THREE from 'three';
import { clamp, damp, smooth } from './util.js';

// One keyframe per section.
// shift: how far the subject slides off-centre (fraction of the viewport) to make room for the panel column.
// span: half-width (world units) that must stay in frame; the camera backs off on narrow screens until it fits.
// rise: extra travel driven by the section's own scroll progress.
const K = [
  { pos: [0, 1.75, 4.4], look: [0, 1.5, 0], shift: [0.2, 0], mshift: [0, 0.2], span: 1.1 },
  { pos: [0, 3.2, 9.2], look: [0, 3.2, -5], shift: [0, -0.06], mshift: [0, -0.02], span: 6.3 },
  { pos: [8.4, 2.2, 5.5], look: [14, 1.2, -2], shift: [0.3, 0], mshift: [0, -0.14], span: 3.2, rise: { pos: [0, 6, -7], look: [0, 4.6, -7] } },
  { pos: [0, 31, 2], look: [0, 18, -14], shift: [0.22, 0], mshift: [0, -0.3], span: 14.5 },
  { pos: [6.5, 24, -3], look: [0, 18, -14], shift: [0.2, 0], mshift: [0, -0.16], span: 8.6 },
  { pos: [-9, 20.5, -4], look: [1, 18, -15], shift: [0.2, 0], mshift: [0, -0.16], span: 6.5 },
  { pos: [0, 2.6, 8.5], look: [0, 1.5, 0], shift: [0.2, 0], mshift: [0, -0.14], span: 2.6 },
].map((k) => ({ ...k, pos: new THREE.Vector3(...k.pos), look: new THREE.Vector3(...k.look) }));

const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(20)); // camera fov is 40

export function createRig(camera) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), la = new THREE.Vector3(), lb = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const sm = { x: 0, y: 0 };
  const back = [];

  // the hero with a mic box (narrow screens): aim at the mic and slide the view so it lands in the box
  const framed = { ...K[0], pos: new THREE.Vector3(), look: new THREE.Vector3() };
  function frameMic({ x, y, width, height }, w, h) {
    const tall = height > width * 1.3; // a column shows the whole stand, a band shows the head and rings
    const at = tall ? 1.05 : 1.68, world = tall ? 2.5 : 1.15;
    framed.look.set(0, at, 0);
    framed.pos.set(0, at + 0.25, Math.max(3, (world * h) / height / (2 * TAN_HALF_FOV)));
    framed.shift = framed.mshift = [0.5 - (x + width / 2) / w, 0.5 - (y + height / 2) / h];
    framed.span = 0;
    return framed;
  }

  function key(i, progress, aspect, pos, look, box, w, h) {
    const k = i === 0 && box ? frameMic(box, w, h) : K[i];
    pos.copy(k.pos);
    look.copy(k.look);
    if (k.rise) {
      const p = smooth(clamp(progress(i)));
      pos.add(tmp.set(...k.rise.pos).multiplyScalar(p));
      look.add(tmp.set(...k.rise.look).multiplyScalar(p));
    }
    const need = k.span / (TAN_HALF_FOV * aspect);
    const dist = pos.distanceTo(look);
    back[i] = Math.max(0, need - dist, k === framed ? dist - 4.4 : 0); // the fog backs off with the camera
    if (need > dist) pos.sub(look).multiplyScalar(need / dist).add(look);
    return k;
  }

  return {
    // w, h: the content area between the gutters; screen: the whole canvas (W) and its gutter offset (gx)
    update({ a: i, b: j, t: x }, progress, pointer, dt, w, h, box, screen = {}) {
      const W = screen.W ?? w, gx = screen.gx ?? 0;
      const aspect = w / h;
      const t = (x + smooth(x)) / 2; // half-eased: never stops while you scroll
      const ka = { ...key(i, progress, aspect, a, la, box, w, h) };
      const kb = key(j, progress, aspect, b, lb, box, w, h);
      sm.x = damp(sm.x, pointer.x, 3, dt);
      sm.y = damp(sm.y, pointer.y, 3, dt);
      camera.position.lerpVectors(a, b, t).add(tmp.set(sm.x * 0.22, sm.y * 0.1, 0));
      camera.lookAt(tmp.lerpVectors(la, lb, t));
      const sa = aspect < 1 ? ka.mshift : ka.shift, sb = aspect < 1 ? kb.mshift : kb.shift;
      const sx = sa[0] + (sb[0] - sa[0]) * t, sy = sa[1] + (sb[1] - sa[1]) * t;
      camera.setViewOffset(W, h, gx + sx * w, sy * h, W, h);
      camera.updateMatrixWorld();
      return back[i] + (back[j] - back[i]) * t;
    },
  };
}
