import * as THREE from 'three';
import { mapXY } from '../render.js';
import { bus } from '../state.js';
import { C, clamp, damp, glowTexture, placeLabels, range, smooth, toScreen } from './util.js';

const Y = 18, W = 18, CZ = -14;
const toWorld = (lat, lon) => { const { x, y } = mapXY(lat, lon); return new THREE.Vector3((x - 0.5) * W, Y, CZ + (y - 0.5) * W); };
const LINK = 0x4fd1c5; // teal, for connection lines only (--link in sec-map.css)
const additive = (color, opacity) => ({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });

function arc(a, b, mat) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += 0.8 + a.distanceTo(b) * 0.18;
  const geo = new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(48));
  return new THREE.Line(geo, mat);
}

/** The live-projects map, campus network and partner arcs share one node map. */
export function buildMap({ scene, site, state, canvas }) {
  const group = new THREE.Group();
  scene.add(group);

  const table = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, W * 1.2), new THREE.MeshBasicMaterial({ color: 0x17120f }));
  table.rotation.x = -Math.PI / 2;
  table.position.set(0, Y - 0.3, CZ);
  group.add(table);

  // graticule only: true lat/lon, no hand-drawn border
  const grid = [];
  for (let lon = 65; lon <= 95; lon += 5) grid.push(toWorld(6, lon), toWorld(35, lon));
  for (let lat = 10; lat <= 35; lat += 5) grid.push(toWorld(lat, 64), toWorld(lat, 96));
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grid), new THREE.LineBasicMaterial({ color: C.rigging })));

  const halo = glowTexture();
  const nodeGeo = new THREE.SphereGeometry(0.16, 20, 14), pillarGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6);
  pillarGeo.translate(0, 0.8, 0);
  const container = document.querySelector('.cities');
  const nodes = site.cities.map((c) => {
    const p = toWorld(c.lat, c.lon);
    const node = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: 0xe8962a }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, ...additive(C.tungsten, 0), depthTest: false }));
    const pillar = new THREE.Mesh(pillarGeo, new THREE.MeshBasicMaterial(additive(C.tungsten, 0.45)));
    node.position.copy(p); glow.position.copy(p); pillar.position.copy(p);
    glow.scale.setScalar(1.5);
    group.add(node, glow, pillar);
    return { id: c.id, p, at: p.clone(), node, glow, pillar, lit: 0, el: container?.querySelector(`[data-city="${c.id}"]`) };
  });

  const arcMat = new THREE.LineBasicMaterial(additive(LINK, 0.8));
  const hubArcs = nodes.slice(1).map((n) => { const l = arc(nodes[0].p, n.p, arcMat); group.add(l); return l; });

  // campus satellites around each hub (illustrative, not a count)
  const satPos = [], satLines = [];
  nodes.forEach((n, i) => {
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7 + i, r = 0.6 + ((k * 37 + i * 11) % 5) * 0.12;
      const s = n.p.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      satPos.push(s); satLines.push(n.p, s);
    }
  });
  const satMat = new THREE.PointsMaterial({ color: C.dust, size: 0.14, transparent: true, opacity: 0 });
  const satLineMat = new THREE.LineBasicMaterial({ color: C.dust, transparent: true, opacity: 0 });
  group.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(satPos), satMat));
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(satLines), satLineMat));

  // partner arcs fan out from the picked city (Delhi until one is picked)
  const briefMat = new THREE.LineBasicMaterial(additive(LINK, 0));
  let briefArcs = [];
  const placeBrief = () => {
    briefArcs.forEach((l) => { group.remove(l); l.geometry.dispose(); });
    const from = nodes.find((n) => n.id === state.city) || nodes[0];
    briefArcs = nodes.filter((n) => n !== from).map((n) => { const l = arc(from.p, n.p, briefMat); group.add(l); return l; });
  };
  placeBrief();
  bus.addEventListener('city', placeBrief);

  // size and slide the map so the city nodes fill the .cities box, wherever the camera is
  const centre = nodes.reduce((v, n) => v.add(n.p), new THREE.Vector3()).divideScalar(nodes.length);
  const to = centre.clone(), v = new THREE.Vector3();
  let scale = 1;
  const onPlane = (x, y, camera, w, h) => {
    v.set((x / w) * 2 - 1, 1 - (y / h) * 2, 0.5).unproject(camera).sub(camera.position);
    return v.multiplyScalar((Y - camera.position.y) / v.y).add(camera.position).clone();
  };
  const bounds = (camera, w, h) => {
    const at = nodes.map((n) => toScreen(v.copy(n.p).sub(centre).multiplyScalar(scale).add(to).clone(), camera, w, h));
    const xs = at.map((a) => a.x), ys = at.map((a) => a.y);
    const x = Math.min(...xs), y = Math.min(...ys), bw = Math.max(...xs) - x, bh = Math.max(...ys) - y;
    return { cx: x + bw / 2, cy: y + bh / 2, bw, bh };
  };
  // desktop home only: the map scrolls away with its box instead of sticking to the top, under the track text
  const home = container?.closest('#map'), wide = matchMedia('(min-width: 761px)');
  const fit = (camera, ride) => {
    const box = container.getBoundingClientRect(), view = canvas.getBoundingClientRect();
    const w = canvas.clientWidth, h = canvas.clientHeight;
    // left labels (Mumbai) need room; the other side only needs the dot's margin
    const padL = Math.min(96, box.width * 0.27), padR = Math.min(64, box.width * 0.05);
    const roomW = box.width - padL - padR, roomH = box.height - 72;
    if (roomW <= 0 || roomH <= 0) return;
    const x = box.left - view.left + padL + roomW / 2, mid = box.top - view.top + box.height / 2 + 12, y = ride ? mid : Math.max(h * 0.05, mid);
    camera.updateMatrixWorld();
    for (let i = 0; i < 3; i++) {
      const size = bounds(camera, w, h);
      scale = clamp(scale * Math.min(roomW / size.bw, roomH / size.bh), 0.4, 2.4);
      const b = bounds(camera, w, h);
      to.add(onPlane(x, y, camera, w, h).sub(onPlane(b.cx, b.cy, camera, w, h)));
    }
  };

  return {
    update(dt, f, local, _pointer, camera) {
      const m = f + local(3) * 0.8;
      // full fit on this section, easing back to the true size for campus and partners
      const on = container && f > 2.1 && f < 4;
      // once the section is past, the campus and partner flights get the map back as before
      const ride = !!home && wide.matches && home.getBoundingClientRect().bottom > 0;
      const fade = ride ? smooth(range(container.getBoundingClientRect().bottom / innerHeight, 0.25, 0.55)) : 1;
      if (on && fade) fit(camera, ride);
      const k = on ? 1 - smooth(range(f, 3.4, 4)) : 0;
      group.scale.setScalar(1 + (scale - 1) * k);
      group.position.copy(centre).lerp(to, k).addScaledVector(centre, -group.scale.x);
      nodes.forEach((n, i) => {
        const target = smooth(range(m, 2.55 + i * 0.05, 2.75 + i * 0.05));
        const sel = n.id === state.city || n.el?.classList.contains('is-hot') || !!state.people?.people.some((m) => m.profile.city === n.id); // Find your people matches glow too
        n.lit = damp(n.lit, target * (sel ? 1.6 : 1), 10, dt);
        const size = fade / group.scale.x; // the fit spreads the cities apart, it does not fatten them
        n.node.scale.setScalar(Math.max(0.001, n.lit * size));
        n.glow.scale.setScalar(1.5 * size);
        n.pillar.scale.x = n.pillar.scale.z = size;
        n.glow.material.opacity = Math.min(1, n.lit) * 0.3 * fade;
        n.pillar.scale.y = Math.max(0.001, n.lit * size);
      });
      const draw = smooth(range(m, 2.6, 3)); // fully drawn when the section rests
      hubArcs.forEach((l) => l.geometry.setDrawRange(0, Math.floor(49 * draw)));
      const campus = smooth(range(f, 3.4, 3.95)) * (1 - smooth(range(f, 5.4, 5.9)));
      arcMat.opacity = 0.8 * fade;
      satMat.opacity = campus * 0.8 * fade;
      satLineMat.opacity = campus * 0.5 * fade;
      briefMat.opacity = smooth(range(f, 4.4, 4.95)) * (1 - smooth(range(f, 5.4, 5.9))) * 0.85 * fade;

      if (!container || f < 2.1 || f > 3.95) return;
      group.updateMatrixWorld();
      placeLabels(container, nodes.map((n) => ({ el: n.el, point: n.node.getWorldPosition(n.at), show: n.lit > 0.5 && fade > 0.5 })), camera, canvas.clientWidth, canvas.clientHeight);
    },
  };
}
