import * as THREE from 'three';
import { bus } from '../state.js';
import { C, clamp, damp, glowTexture, smooth } from './util.js';

const METAL = { bronze: 0xe0925a, silver: 0xdfe6ee, gold: 0xffc23f };

/** Level name as a small floating sign. */
function sign(text, color) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 128);
    g.font = "800 84px 'Big Shoulders Display Variable', sans-serif";
    g.textBaseline = 'middle';
    g.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    g.fillText(text, 8, 68);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(2.2, 0.55, 1);
  return s;
}

/**
 * Stage boards that rise out of the floor, a ball of light that hops up them, and a level lighting in its
 * metal each time it lands. On the home page scrolling climbs; on the Streak Arena your wins do.
 */
export function buildLadder({ scene, site, state, lowPower }) {
  const PER = 2; // two boards per level
  const levels = site.ladder.levels;
  const N = levels.length * PER;
  const at = (i, out = new THREE.Vector3()) => out.set(14 + Math.sin(i * 0.55) * 0.35, 0.25 + i * 0.5, -1 - i * 0.85);
  const named = document.body.dataset.page === 'streak.html'; // on the home page the stairs are decoration, clear of the text
  const metals = levels.map((l) => METAL[l.name.split(' ')[0].toLowerCase()]);
  const group = new THREE.Group();
  scene.add(group);
  const glowMap = glowTexture();
  const additive = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };

  const boardGeo = new THREE.BoxGeometry(2.2, 0.24, 0.82), noseGeo = new THREE.BoxGeometry(2.24, 0.05, 0.05);
  const steps = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group();
    const board = new THREE.Mesh(boardGeo, new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.65, emissive: 0x241a11 }));
    board.receiveShadow = !lowPower;
    const nose = new THREE.Mesh(noseGeo, new THREE.MeshBasicMaterial({ color: 0x6b5542 }));
    nose.position.set(0, 0.13, 0.42);
    g.add(board, nose);
    group.add(g);
    return { g, board, nose, lit: 0 };
  });

  // per level: sign, landing pulse
  const tiers = levels.map((l, k) => {
    const label = named ? sign(l.name, metals[k]) : new THREE.Object3D();
    label.position.copy(at(k * PER + 1)).add(new THREE.Vector3(2.35, 0.45, 0));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 48), new THREE.MeshBasicMaterial({ color: metals[k], ...additive, opacity: 0, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(at(k * PER + 1)).add(new THREE.Vector3(0, 0.15, 0));
    group.add(label, ring);
    return { label, ring, pulse: 1, on: false };
  });

  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), new THREE.MeshBasicMaterial({ color: C.tungsten }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: C.tungsten, ...additive, opacity: 0.9 }));
  halo.scale.setScalar(1.6);
  marker.add(halo);
  group.add(marker);

  // sparks drifting up the flight
  const count = lowPower ? 70 : 220;
  const seeds = Float32Array.from({ length: count * 3 }, () => Math.random());
  const pos = new Float32Array(count * 3);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffd9a8, size: 0.05, ...additive, opacity: 0.8 }));
  sparks.frustumCulled = false;
  group.add(sparks);

  const spot = new THREE.SpotLight(0xffd6a0, 0, 14, 0.42, 0.7, 1.2);
  spot.castShadow = !lowPower;
  scene.add(spot, spot.target);

  let paused = state.paused, streak = state.streak, played = false; // once you play, your wins drive the climb
  bus.addEventListener('streak', () => { streak = state.streak; played = true; });
  bus.addEventListener('paused', () => { paused = state.paused; });

  const p = new THREE.Vector3(), q = new THREE.Vector3(), tint = new THREE.Color();
  let climb = 0, time = 0; // climb: boards under the ball, fractional while it is mid-hop

  return {
    update(dt, _f, _local, _pointer, _camera, scroll) {
      const { a, b, t } = scroll.seg;
      const w = a === 2 && b === 2 ? 1 : b === 2 ? t : a === 2 ? 1 - t : 0; // how much this section is on stage
      group.visible = w > 0.01;
      spot.intensity = 60 * w;
      if (!group.visible) return;
      time += dt;

      const goal = Math.min(N, played ? streak * PER : smooth(clamp(scroll.pinned(2) * 1.08)) * N);
      climb = damp(climb, goal, 7, dt);

      steps.forEach((s, i) => {
        const up = smooth(clamp(w * 1.9 - i * 0.075)); // boards arrive one after another
        const on = climb > i + 0.5;
        s.lit = damp(s.lit, on ? 1 : 0, 9, dt);
        at(i, s.g.position).y -= (1 - up) * 6;
        s.g.position.y += s.lit * 0.07;
        s.g.rotation.y = (1 - up) * (i % 2 ? 0.9 : -0.9);
        const metal = metals[Math.floor(i / PER)];
        s.board.material.emissive.setHex(0x241a11).lerp(tint.setHex(metal), s.lit * 0.22);
        s.nose.material.color.setHex(on ? metal : 0x6b5542);
        if (on && paused && i >= streak * PER - PER) s.nose.material.color.multiplyScalar(0.45);
      });

      tiers.forEach((tier, k) => {
        const reached = climb > k * PER + 1.5;
        if (reached && !tier.on) tier.pulse = 0;
        tier.on = reached;
        tier.pulse = Math.min(1, tier.pulse + dt * 1.1);
        tier.ring.scale.setScalar(1 + tier.pulse * 2.6);
        tier.ring.material.opacity = (1 - tier.pulse) * 0.9;
        if (named) tier.label.material.opacity = damp(tier.label.material.opacity, (reached ? 1 : 0.22) * w, 8, dt);
      });

      // the ball arcs from board to board
      const i = Math.floor(climb), hop = climb - i;
      const stand = (n, out) => (n <= 0 ? at(0, out).add({ x: 0, y: -0.25, z: 1.1 }) : at(Math.min(n, N) - 1, out).add({ x: 0, y: 0.38, z: 0 }));
      stand(i, p).lerp(stand(i + 1, q), hop);
      p.y += Math.sin(hop * Math.PI) * 0.55 + (goal === climb || Math.abs(goal - climb) < 0.02 ? Math.abs(Math.sin(time * 3)) * 0.12 : 0);
      marker.position.copy(p);
      marker.material.color.set(paused ? C.dust : C.tungsten);
      spot.position.set(p.x - 2, p.y + 6, p.z + 3.5);
      spot.target.position.copy(p);

      for (let n = 0; n < count; n++) {
        const life = (seeds[n * 3] + time * (0.08 + seeds[n * 3 + 1] * 0.12)) % 1;
        at(seeds[n * 3 + 2] * Math.max(1, climb), p);
        pos[n * 3] = p.x + (seeds[n * 3 + 1] - 0.5) * 2.6;
        pos[n * 3 + 1] = p.y + life * 2.4;
        pos[n * 3 + 2] = p.z;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparks.material.opacity = 0.8 * w;
    },
  };
}
