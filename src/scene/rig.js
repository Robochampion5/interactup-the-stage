import * as THREE from 'three';
import { clamp, damp, smooth } from './util.js';

// One keyframe per act (docs/design-plan.md, storyboard).
// shift: how far the subject slides off-centre (fraction of the viewport) to make room for the panel column.
// span: half-width (world units) that must stay in frame; the camera backs off on narrow screens until it fits.
// rise: extra travel driven by the act's own scroll progress.
const K = [
  { pos: [0, 1.75, 4.4], look: [0, 1.5, 0], shift: [0.2, 0], mshift: [0, 0.2], span: 1.1 },
  { pos: [0, 3.4, 11.5], look: [0, 1.9, -5], shift: [0, -0.06], mshift: [0, -0.02], span: 6.3 },
  { pos: [8.4, 2.2, 5.5], look: [14, 1.2, -2], shift: [0.2, 0], mshift: [0, -0.14], span: 3.2, rise: { pos: [0, 6, -7], look: [0, 4.6, -7] } },
  { pos: [0, 31, 2], look: [0, 18, -14], shift: [0.2, 0], mshift: [0, -0.3], span: 8.6 },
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

  function key(i, local, aspect, pos, look) {
    const k = K[i];
    pos.copy(k.pos);
    look.copy(k.look);
    if (k.rise) {
      const p = smooth(clamp(local(i) * 1.4));
      pos.add(tmp.set(...k.rise.pos).multiplyScalar(p));
      look.add(tmp.set(...k.rise.look).multiplyScalar(p));
    }
    const need = k.span / (TAN_HALF_FOV * aspect);
    const dist = pos.distanceTo(look);
    back[i] = Math.max(0, need - dist);
    if (need > dist) pos.sub(look).multiplyScalar(need / dist).add(look);
    return k;
  }

  return {
    update(f, local, pointer, dt, w, h) {
      const aspect = w / h;
      const i = Math.min(Math.floor(f), K.length - 2);
      const x = clamp(f - i), t = (x + smooth(x)) / 2; // half-eased: never stops while you scroll
      const ka = key(i, local, aspect, a, la);
      const kb = key(i + 1, local, aspect, b, lb);
      sm.x = damp(sm.x, pointer.x, 3, dt);
      sm.y = damp(sm.y, pointer.y, 3, dt);
      camera.position.lerpVectors(a, b, t).add(tmp.set(sm.x * 0.22, sm.y * 0.1, 0));
      camera.lookAt(tmp.lerpVectors(la, lb, t));
      const sa = aspect < 1 ? ka.mshift : ka.shift, sb = aspect < 1 ? kb.mshift : kb.shift;
      const sx = sa[0] + (sb[0] - sa[0]) * t, sy = sa[1] + (sb[1] - sa[1]) * t;
      camera.setViewOffset(w, h, sx * w, sy * h, w, h);
      camera.updateMatrixWorld();
      return back[i] + (back[i + 1] - back[i]) * t;
    },
  };
}
