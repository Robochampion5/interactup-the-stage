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

  const doors = [-4.8, -1.6, 1.6, 4.8].map((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, -6 - Math.abs(x) * 0.15);
    g.rotation.y = -x * 0.06;
    [-0.9, 0.9].forEach((px) => { const m = new THREE.Mesh(post, frame); m.position.set(px, 1.55, 0); g.add(m); });
    const top = new THREE.Mesh(lintel, frame); top.position.y = 3.1; g.add(top);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 3.0), lightMat()); glow.position.set(0, 1.5, -0.05); g.add(glow);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), spillMat()); spill.rotation.x = -Math.PI / 2; spill.position.set(0, 0.012, 1.7); g.add(spill);
    scene.add(g);
    g.updateMatrixWorld();
    return {
      g, key: keys[i], glow, spill, i: 0.5,
      el: container?.querySelector(`[data-door="${keys[i]}"]`),
      anchor: new THREE.Vector3(0, 0.35, 0.2).applyMatrix4(g.matrixWorld),
      left: new THREE.Vector3(-0.82, 1.5, 0).applyMatrix4(g.matrixWorld),
      right: new THREE.Vector3(0.82, 1.5, 0).applyMatrix4(g.matrixWorld),
    };
  });

  return {
    update(dt, f, _local, _pointer, camera) {
      for (const d of doors) {
        d.g.visible = f < 2.3 || f > 4.9; // out of shot over the map; keeps its glow from bleeding through
        const reveal = 0.12 + 0.88 * range(f, 0.35, 0.85);
        d.i = damp(d.i, (d.key === state.audience ? 1 : 0.22) * reveal, 5, dt);
        d.glow.material.uniforms.uI.value = d.i;
        d.spill.material.uniforms.uI.value = d.i;
      }
      if (!container || f < 0.2 || f > 2.2) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      placeLabels(container, doors.map((d) => ({
        el: d.el, point: d.anchor, show: f > 0.5 && f < 1.7,
        width: Math.max(84, Math.min(200, toScreen(d.right, camera, w, h).x - toScreen(d.left, camera, w, h).x)).toFixed(0),
      })), camera, w, h);
    },
  };
}
