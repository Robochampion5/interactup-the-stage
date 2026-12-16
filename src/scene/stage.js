import * as THREE from 'three';
import { C, canvasTexture, clamp, damp, range, smooth } from './util.js';

const planks = () =>
  canvasTexture(256, (g, s) => {
    g.fillStyle = '#2c211a';
    g.fillRect(0, 0, s, s);
    const n = 8, pw = s / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `hsl(24 ${22 + (i % 3) * 4}% ${13 + ((i * 7) % 5)}%)`;
      g.fillRect(i * pw + 1, 0, pw - 2, s);
      g.fillStyle = 'rgba(0,0,0,0.55)';
      g.fillRect(i * pw, ((i * 97) % s), pw, 2); // plank ends
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,220,180,0.035)'; g.fillRect(i * pw + 4 + k * 3, 0, 1, s); }
    }
  });

const grilleMap = () =>
  canvasTexture(64, (g, s) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, s, s);
    g.strokeStyle = '#fff';
    g.lineWidth = 2.5;
    for (let i = 0; i <= s; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); }
  });

const coneMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { uI: { value: 1 }, uColor: { value: new THREE.Color(0xffc477) }, uLen: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uLen; varying vec3 vN; varying vec3 vV; varying float vD;
      void main() {
        vD = position.z / uLen;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uI; uniform vec3 uColor; varying vec3 vN; varying vec3 vV; varying float vD;
      void main() {
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
        float fall = smoothstep(0.0, 0.18, vD) * (1.0 - vD * 0.8);
        gl_FragColor = vec4(uColor * uI * edge * fall * 0.22, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });

export function buildStage({ scene, state, lowPower }) {
  const shadows = !lowPower;

  // floor
  const floorTex = planks();
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(9, 9);
  floorTex.anisotropy = 4;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 64), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = shadows;
  scene.add(floor);

  // microphone on a stand, built from primitives
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd9d0c3, metalness: 1, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1814, metalness: 0.7, roughness: 0.45 });
  const grilleTex = grilleMap();
  grilleTex.wrapS = grilleTex.wrapT = THREE.RepeatWrapping;
  grilleTex.repeat.set(22, 11);
  const grille = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, metalness: 1, roughness: 0.32, alphaMap: grilleTex, alphaTest: 0.5, side: THREE.DoubleSide });

  const mic = new THREE.Group();
  const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = shadows && y < 0.1; mic.add(m); return m; };
  add(new THREE.CylinderGeometry(0.34, 0.4, 0.05, 48), dark, 0.025);
  add(new THREE.CylinderGeometry(0.018, 0.018, 1.32, 16), chrome, 0.71);
  const head = new THREE.Group();
  head.position.y = 1.4;
  head.rotation.x = 0.32; // capsule tipped toward the audience
  mic.add(head);
  const hm = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; head.add(m); return m; }; // no shadow: it lands beside the base and reads as a hole
  hm(new THREE.LatheGeometry([0, 0.03, 0.045, 0.062, 0.078, 0.06, 0].map((r, i) => new THREE.Vector2(r, [0, 0, 0.05, 0.2, 0.25, 0.27, 0.27][i])), 32), chrome, 0);
  hm(new THREE.SphereGeometry(0.118, 32, 24), dark, 0.38).scale.y = 1.15;
  hm(new THREE.SphereGeometry(0.13, 48, 32), grille, 0.38).scale.y = 1.15;
  hm(new THREE.TorusGeometry(0.131, 0.011, 8, 48), chrome, 0.38).rotation.x = Math.PI / 2;
  scene.add(mic);
  const headCenter = new THREE.Vector3(0, 1.4 + 0.38 * Math.cos(0.32), 0.38 * Math.sin(0.32));

  // glow rings driven by the booth's live mic level
  const ringMat = (o) => new THREE.MeshBasicMaterial({ color: C.tungsten, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
  const rings = [0, 1, 2].map((i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.24 + i * 0.09, 0.005, 8, 96), ringMat(0.12));
    r.position.copy(headCenter);
    scene.add(r);
    return r;
  });

  // spotlight + visible beam + dust caught in it
  const spot = new THREE.SpotLight(0xffd6a0, lowPower ? 70 : 95, 16, 0.34, 0.6, 1.3);
  spot.position.set(-0.9, 7.6, 0.9);
  spot.target.position.set(0, 0.9, 0);
  if (shadows) {
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.bias = -0.0005;
    spot.shadow.camera.near = 3;
    spot.shadow.camera.far = 12;
  }
  scene.add(spot, spot.target);

  const LEN = 8.6;
  const BEAM = 0.2; // visible shaft is narrower than the light's falloff, so its edges read on screen
  const coneGeo = new THREE.ConeGeometry(Math.tan(BEAM) * LEN, LEN, 48, 1, true);
  coneGeo.translate(0, -LEN / 2, 0);
  coneGeo.rotateX(-Math.PI / 2); // apex at origin, opening along +z so lookAt aims it
  const beamMat = coneMaterial();
  beamMat.uniforms.uLen.value = LEN;
  const beam = new THREE.Mesh(coneGeo, beamMat);
  scene.add(beam);

  const count = lowPower ? 160 : 520;
  const pts = new Float32Array(count * 3);
  const R = Math.tan(BEAM) * LEN;
  for (let i = 0; i < count; i++) {
    const z = LEN * (0.25 + 0.7 * Math.random());
    const r = R * (z / LEN) * Math.sqrt(Math.random()) * 0.9;
    const a = Math.random() * Math.PI * 2;
    pts.set([Math.cos(a) * r, Math.sin(a) * r, z], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffd9a8, size: 0.022, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.add(dust);

  // velvet curtains: part as the camera pulls back, frame the stage again at curtain call
  const cGeo = new THREE.PlaneGeometry(6, 9.5, 160, 1);
  const p = cGeo.attributes.position;
  const shade = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), ph = x * 6.2;
    p.setZ(i, Math.sin(ph) * 0.2 + Math.sin(x * 13.7) * 0.04);
    // fold shading baked in so the velvet reads even under one lamp; darker toward both edges
    const s = (0.35 + 0.65 * (0.5 + 0.5 * Math.cos(ph))) * (0.55 + 0.45 * Math.min(1, (3 - Math.abs(x)) / 1.2));
    shade.set([s, s, s], i * 3);
  }
  cGeo.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  cGeo.computeVertexNormals();
  const velvet = new THREE.MeshStandardMaterial({ color: C.velvet, roughness: 0.95, side: THREE.DoubleSide, vertexColors: true });
  const curtains = [-1, 1].map((s) => { const m = new THREE.Mesh(cGeo, velvet); m.position.set(0, 4.75, 1.6); m.userData.s = s; m.receiveShadow = shadows; scene.add(m); return m; });

  const hemi = new THREE.HemisphereLight(0xffe2c0, 0x140d09, 0.07);
  scene.add(hemi);

  // phones: the home mic belongs to the hero only; past it, nothing of it is drawn behind the text
  const phoneHome = document.body.classList.contains('home') && matchMedia('(max-width: 760px)');
  const aim = { x: 0, z: 0 };
  let level = 0;
  return {
    update(dt, f, _local, pointer) {
      // the cursor moves the spot on the hero; elsewhere it settles centre stage
      const onHero = 1 - range(f, 0.15, 0.6);
      aim.x = damp(aim.x, pointer.x * 0.9 * onHero, 4, dt);
      aim.z = damp(aim.z, -pointer.y * 0.45 * onHero, 4, dt);
      spot.target.position.set(aim.x, 0.9, aim.z);
      const gone = phoneHome && phoneHome.matches && f >= 0.001;
      beam.visible = !gone && (f < 2.3 || f > 4.9); // the stage set is out of shot over the map
      beam.position.copy(spot.position);
      beam.lookAt(spot.target.position);

      level = damp(level, state.level, 14, dt);
      // the mic leaves by the stage trapdoor before it gets between the camera and the doors, and rises for the curtain call
      const down = smooth(range(f, 0.12, 0.75)) * (1 - smooth(range(f, 4.5, 5.4)));
      mic.position.y = -2.2 * down;
      mic.visible = !gone && down < 1;
      rings.forEach((r) => { r.position.y = headCenter.y + mic.position.y; r.visible = !gone && down < 0.6; });
      rings.forEach((r, i) => {
        const l = clamp(level * 1.6 - i * 0.25);
        r.material.opacity = (0.1 + l * 0.8) * clamp(1 - down * 1.7);
        r.scale.setScalar(1 + l * (0.35 + i * 0.2));
      });

      const call = smooth(range(f, 5.1, 5.9)); // curtain call: house lights up, spot opens to a wash
      const pull = smooth(range(f, 0, 0.9));
      const gap = f < 3 ? 1.15 + pull * 7.5 : 8.65 - call * 5.9;
      curtains.forEach((c) => { c.position.x = c.userData.s * (gap + 3); c.visible = f < 1.5 || f > 4.9; });
      hemi.intensity = 0.07 + call * 1.0;
      spot.angle = 0.34 + call * 0.2;
      spot.intensity = (lowPower ? 70 : 95) * (1 + level * 0.3) * (1 - call * 0.25);
      beamMat.uniforms.uI.value = (1 + level * 0.6 + (1 - pull) * 0.5) * (1 - call * 0.55);
    },
  };
}
