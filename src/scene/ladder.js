import * as THREE from 'three';
import { bus } from '../state.js';
import { C, damp } from './util.js';

export function buildLadder({ scene, site, state }) {
  const N = site.ladder.steps;
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.24, 0.82), new THREE.MeshBasicMaterial(), N);
  const dummy = new THREE.Object3D();
  const at = (i) => new THREE.Vector3(14, 0.25 + i * 0.5, -1 - i * 0.85);
  for (let i = 0; i < N; i++) { dummy.position.copy(at(i)); dummy.updateMatrix(); steps.setMatrixAt(i, dummy.matrix); }
  scene.add(steps);

  const lit = new THREE.Color(C.tungsten), off = new THREE.Color(C.rigging), held = new THREE.Color(0x8a5a18);
  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), new THREE.MeshBasicMaterial({ color: C.house }));
  scene.add(marker);
  const target = at(0).add(new THREE.Vector3(0, -0.6, 1.2));
  marker.position.copy(target);

  const paint = () => {
    const top = Math.min(state.streak, N);
    for (let i = 0; i < N; i++) steps.setColorAt(i, i < top ? (state.paused && i === top - 1 ? held : lit) : off);
    steps.instanceColor.needsUpdate = true;
    target.copy(top ? at(top - 1) : at(0).add(new THREE.Vector3(0, -0.6, 1.2))).add(new THREE.Vector3(0, 0.42, 0));
    marker.material.color.set(state.paused ? C.dust : C.house);
  };
  paint();
  bus.addEventListener('streak', paint);
  bus.addEventListener('paused', paint);

  return {
    update(dt) {
      marker.position.x = damp(marker.position.x, target.x, 8, dt);
      marker.position.y = damp(marker.position.y, target.y, 8, dt);
      marker.position.z = damp(marker.position.z, target.z, 8, dt);
    },
  };
}
