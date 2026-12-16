import * as THREE from 'three';
import { damp, placeLabels, range, toScreen } from './util.js';

const lightMat = () =>
  new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uI; varying vec2 vUv;
      void main() {
        float lift = mix(1.0, 0.4, vUv.y);
        float sides = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
        vec3 warm = vec3(1.0, 0.68, 0.26);
        gl_FragColor = vec4(mix(vec3(0.05, 0.04, 0.03), warm, uI * lift * (0.55 + 0.45 * sides)), 1.0);
      }`,
  });

const spillMat = () =>
  new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uI; varying vec2 vUv;
      void main() {
        float d = length((vUv - vec2(0.5, 1.0)) * vec2(1.6, 1.0));
        gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * uI * smoothstep(1.0, 0.0, d) * 0.5, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });

export function buildDoors({ scene, site, state, canvas }) {
  const keys = Object.keys(site.audiences).filter((k) => k[0] !== '_');
  const frame = new THREE.MeshStandardMaterial({ color: 0x2c231c, roughness: 0.7 });
  const post = new THREE.BoxGeometry(0.16, 3.1, 0.32), lintel = new THREE.BoxGeometry(1.96, 0.2, 0.32);

  const container = document.querySelector('.doors');
  const wide = matchMedia('(min-width: 900px)'); // narrower screens keep the buttons in a snap row below

  const doors = [-4.8, -1.6, 1.6, 4.8].map((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, -6);
    g.scale.setScalar(1.4); // big enough to read from the back of the stage
    [-0.9, 0.9].forEach((px) => { const m = new THREE.Mesh(post, frame); m.position.set(px, 1.55, 0); g.add(m); });
    const top = new THREE.Mesh(lintel, frame); top.position.y = 3.1; g.add(top);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 3.0), lightMat()); glow.position.set(0, 1.5, -0.05); g.add(glow);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), spillMat()); spill.rotation.x = -Math.PI / 2; spill.position.set(0, 0.012, 1.7); g.add(spill);
    scene.add(g);
    g.updateMatrixWorld();
    return {
      g, key: keys[i], glow, spill, i: 0.5,
      el: container?.querySelector(`[data-door="${keys[i]}"]`),
      // the glowing opening: top-left, top-right, bottom-left, bottom-right
      corners: [[-0.82, 3], [0.82, 3], [-0.82, 0], [0.82, 0]].map(([cx, cy]) => new THREE.Vector3(cx, cy, 0).applyMatrix4(g.matrixWorld)),
    };
  });

  const head = document.querySelector('.doors__head');

  // Keep the doorways under the heading: they ride up and down the page with it, shrinking if the screen is short.
  function underHeading(camera, f, w, h) {
    const weight = head && wide.matches ? range(f, 0.1, 0.55) * (1 - range(f, 1.5, 1.9)) : 0;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    if (!weight) return;
    const [tl, , bl] = doors[0].corners;
    const height = toScreen(bl, camera, w, h).y - toScreen(tl, camera, w, h).y;
    const plate = Math.max(0, ...doors.map((d) => d.el?.firstElementChild.offsetHeight || 0));
    const room = h - (head.offsetTop + head.offsetHeight) - plate - 40; // below the settled heading, above the name plates
    const fit = Math.min(1, room / (height * 1.1));
    camera.zoom = 1 + (fit - 1) * weight;
    camera.updateProjectionMatrix();
    const target = head.getBoundingClientRect().bottom + 20 + height * fit * 0.08; // 8% is the lintel above the opening
    camera.view.offsetY += (toScreen(tl, camera, w, h).y - target) * weight;
    camera.updateProjectionMatrix();
  }

  return {
    update(dt, f, _local, _pointer, camera) {
      for (const d of doors) {
        d.g.visible = f < 2.3 || f > 4.9; // out of shot over the map; keeps its glow from bleeding through
        const reveal = 0.12 + 0.88 * range(f, 0.35, 0.85);
        const lit = d.key === state.audience ? 1 : d.el?.matches(':hover, :focus-visible') ? 0.7 : 0.18;
        d.i = damp(d.i, lit * reveal, 8, dt);
        d.glow.material.uniforms.uI.value = d.i;
        d.spill.material.uniforms.uI.value = d.i;
      }
      const w = canvas.clientWidth, h = canvas.clientHeight;
      underHeading(camera, f, w, h);
      if (!container) return;
      if (!wide.matches) { container.classList.remove('is-projected'); return; }
      if (f < 0.2 || f > 2.2) return;
      placeLabels(container, doors.map((d) => {
        const [tl, tr, bl, br] = d.corners.map((c) => toScreen(c, camera, w, h));
        const left = Math.max(tl.x, bl.x), right = Math.min(tr.x, br.x), top = Math.max(tl.y, tr.y);
        return {
          el: d.el, point: d.corners[0], show: f > 0.55 && f < 1.6,
          at: { x: left, y: top }, width: (right - left).toFixed(0), height: (Math.min(bl.y, br.y) - top).toFixed(0),
        };
      }), camera, w, h);
    },
  };
}
