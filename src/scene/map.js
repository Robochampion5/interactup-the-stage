import * as THREE from 'three';
import { mapXY } from '../render.js';
import { bus } from '../state.js';
import { C, damp, glowTexture, placeLabels, range, smooth } from './util.js';

const Y = 18, W = 18, CZ = -14;
const toWorld = (lat, lon) => { const { x, y } = mapXY(lat, lon); return new THREE.Vector3((x - 0.5) * W, Y, CZ + (y - 0.5) * W); };
const additive = (color, opacity) => ({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });

function arc(a, b, mat) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += 0.8 + a.distanceTo(b) * 0.18;
  const geo = new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(48));
  return new THREE.Line(geo, mat);
}

/** Act 4 map, act 5 campus network and act 6 partner arcs share one node map. */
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
  const textCol = document.querySelector('.act--map .col');
  const nodes = site.cities.map((c) => {
    const p = toWorld(c.lat, c.lon);
    const node = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: 0xe8962a }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, ...additive(C.tungsten, 0), depthTest: false }));
    const pillar = new THREE.Mesh(pillarGeo, new THREE.MeshBasicMaterial(additive(C.tungsten, 0.45)));
    node.position.copy(p); glow.position.copy(p); pillar.position.copy(p);
    glow.scale.setScalar(1.5);
    group.add(node, glow, pillar);
    return { id: c.id, p, node, glow, pillar, lit: 0, el: container.querySelector(`[data-city="${c.id}"]`) };
  });

  const arcMat = new THREE.LineBasicMaterial(additive(C.tungsten, 0.7));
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

  // "your campus" joins the chosen city from the chapter builder
  const mine = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshBasicMaterial({ color: C.tungsten, transparent: true, opacity: 0 }));
  const mineLineMat = new THREE.LineBasicMaterial(additive(C.tungsten, 0));
  let mineLine = null;
  group.add(mine);
  const placeMine = () => {
    const hub = nodes.find((n) => n.id === state.campusCity);
    if (mineLine) { group.remove(mineLine); mineLine.geometry.dispose(); mineLine = null; }
    if (!hub) return;
    mine.position.copy(hub.p).add(new THREE.Vector3(1.1, 0, 0.9));
    mineLine = arc(hub.p, mine.position, mineLineMat);
    group.add(mineLine);
  };
  bus.addEventListener('campusCity', placeMine);

  // partner arcs fan out from the city in the brief
  const briefMat = new THREE.LineBasicMaterial(additive(C.tungsten, 0));
  let briefArcs = [];
  const placeBrief = () => {
    briefArcs.forEach((l) => { group.remove(l); l.geometry.dispose(); });
    const from = nodes.find((n) => n.id === state.briefCity);
    briefArcs = from ? nodes.filter((n) => n !== from).map((n) => { const l = arc(from.p, n.p, briefMat); group.add(l); return l; }) : [];
  };
  placeBrief();
  bus.addEventListener('briefCity', placeBrief);

  let mineOn = 0;
  return {
    update(dt, f, local, _pointer, camera) {
      const m = f + local(3) * 0.8;
      nodes.forEach((n, i) => {
        const target = smooth(range(m, 2.55 + i * 0.09, 2.8 + i * 0.09));
        const sel = n.id === state.city || n.id === state.briefCity && f > 4.5;
        n.lit = damp(n.lit, target * (sel ? 1.6 : 1), 10, dt);
        n.node.scale.setScalar(Math.max(0.001, n.lit));
        n.glow.material.opacity = Math.min(1, n.lit) * 0.3;
        n.pillar.scale.y = Math.max(0.001, n.lit);
      });
      const draw = smooth(range(m, 2.8, 3.25));
      hubArcs.forEach((l) => l.geometry.setDrawRange(0, Math.floor(49 * draw)));
      const campus = smooth(range(f, 3.4, 3.95)) * (1 - smooth(range(f, 5.4, 5.9)));
      satMat.opacity = campus * 0.8;
      satLineMat.opacity = campus * 0.5;
      mineOn = damp(mineOn, state.campusCity ? campus : 0, 6, dt);
      mine.material.opacity = mineOn;
      mineLineMat.opacity = mineOn;
      mine.scale.setScalar(Math.max(0.001, mineOn));
      briefMat.opacity = smooth(range(f, 4.4, 4.95)) * (1 - smooth(range(f, 5.4, 5.9))) * 0.85;

      if (f < 2.1 || f > 3.95) return;
      placeLabels(container, nodes.map((n) => ({ el: n.el, point: n.p, show: n.lit > 0.5, flip: true })), camera, canvas.clientWidth, canvas.clientHeight, textCol);
    },
  };
}
