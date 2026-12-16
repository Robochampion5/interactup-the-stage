import gsap from 'gsap';
import * as THREE from 'three';
import { buildDoors } from './doors.js';
import { buildLadder } from './ladder.js';
import { buildMap } from './map.js';
import { createRig } from './rig.js';
import { buildStage } from './stage.js';
import { C, range, smooth } from './util.js';

export function startScene({ site, scroll, state, onLost }) {
  const lowPower =
    matchMedia('(max-width: 768px)').matches || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 || !!navigator.connection?.saveData;

  const canvas = document.createElement('canvas');
  canvas.id = 'stage';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  // Throws when no usable context; main.js catches it and shows the still version.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.setClearColor(C.ink);
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.ink, 16, 50);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const ctx = { scene, site, state, lowPower, canvas };
  const parts = [buildStage(ctx), buildDoors(ctx), buildLadder(ctx), buildMap(ctx)];
  const rig = createRig(camera);

  let w = 0, h = 0, micBox = null;
  // where the hero keeps room for the mic (narrow screens), as it sits at the top of the page
  const mic = document.querySelector('.home .hero__mic');
  const measure = () => {
    const r = mic?.getBoundingClientRect();
    micBox = r?.height ? { x: r.left - gutterL, y: r.top + scrollY, width: r.width, height: r.height } : null;
  };
  const watch = mic && new ResizeObserver(measure);
  watch?.observe(mic.closest('.hero'));
  // the canvas spans the whole screen; the camera frames only the part between the gutters, so the scene
  // runs on underneath the rail and the content keeps the same composition. Follows the gutter as it animates.
  let gutterL = -1, gutterR = -1;
  const frame = () => {
    const cs = getComputedStyle(document.body), l = parseFloat(cs.paddingLeft) || 0, r = parseFloat(cs.paddingRight) || 0;
    if (l === gutterL && r === gutterR) return;
    gutterL = l; gutterR = r;
    // the vertical field of view sets the scale, so the scene keeps its size; the rig sets the centre
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    gutterL = -1;
    frame();
    measure();
  };
  resize();
  addEventListener('resize', resize);

  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -((e.clientY / innerHeight) * 2 - 1); };
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', onPointer, { passive: true });

  // the forms section and footer are opaque: while one of them reaches the top of the screen, draw nothing
  const covering = new Set();
  const cover = new IntersectionObserver((seen) => seen.forEach((e) => covering[e.isIntersecting ? 'add' : 'delete'](e.target)), { rootMargin: '0px 0px -99% 0px' });
  document.querySelectorAll('.portal, .footer').forEach((el) => cover.observe(el));

  let owed = 0;
  const tick = (_time, deltaMs) => {
    // phones (hero.css): while on the hero the canvas scrolls away with the page, so no text slides over the mic
    if (mic) canvas.classList.toggle('is-inhero', scroll.f < 0.001);
    if (covering.size) return;
    frame(); // cheap when the gutters have not moved
    owed += deltaMs;
    if (lowPower && owed < 30) return; // about 30 frames a second on phones and small machines
    const dt = Math.min(owed / 1000, 0.1);
    owed = 0;
    const f = scroll.f;
    // tighter fog over the map so the stage far below drops out
    const overMap = smooth(range(f, 2.2, 2.8)) * (1 - smooth(range(f, 5.2, 5.7)));
    scene.fog.near = 16 + overMap * 6;
    scene.fog.far = 50 - overMap * 16;
    const back = rig.update(scroll.seg, scroll.pinned, pointer, dt, w - gutterL - gutterR, h, micBox, { W: w, gx: (gutterR - gutterL) / 2 }) * overMap;
    scene.fog.near += back;
    scene.fog.far += back;
    for (const p of parts) p.update(dt, f, scroll.local, pointer, camera, scroll);
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  const onVisibility = () => (document.hidden ? gsap.ticker.remove(tick) : gsap.ticker.add(tick));
  document.addEventListener('visibilitychange', onVisibility);

  function dispose() {
    gsap.ticker.remove(tick);
    watch?.disconnect();
    cover.disconnect();
    removeEventListener('resize', resize);
    removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) {
        for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
        m.dispose();
      }
    });
    renderer.dispose();
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dispose(); onLost(); });
  addEventListener('pagehide', (e) => !e.persisted && dispose());

  requestAnimationFrame(() => canvas.classList.add('is-ready'));
  return { dispose };
}
