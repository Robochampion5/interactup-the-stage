import * as THREE from 'three';
import { bus } from '../state.js';
import { C, damp } from './util.js';

/** Act 3: a staircase of stage boards. Lit steps carry a tungsten nosing; a follow-spot climbs with you. */
export function buildLadder({ scene, site, state, lowPower }) {
  const PER = 2; // two boards per level: the camera frames a 12-board run
  const N = site.ladder.levels.length * PER;
  const at = (i) => new THREE.Vector3(14, 0.25 + i * 0.5, -1 - i * 0.85);
  const dummy = new THREE.Object3D();

  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.24, 0.82), new THREE.MeshStandardMaterial({ roughness: 0.7, emissive: 0x241a11 }), N); // emissive: far steps read as wood, not black holes
  const nosing = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.035, 0.035), new THREE.MeshBasicMaterial(), N);
  steps.receiveShadow = !lowPower;
  scene.add(steps, nosing);

  const board = new THREE.Color(0x4a3a2c), litBoard = new THREE.Color(0x8a6236);
  const lamp = new THREE.Color(C.tungsten), held = new THREE.Color(0x8a5a18);

  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), new THREE.MeshBasicMaterial({ color: C.tungsten }));
  marker.castShadow = !lowPower;
  scene.add(marker);
  const start = at(0).add(new THREE.Vector3(0, -0.6, 1.2));
  const target = start.clone();
  marker.position.copy(start);

  const spot = new THREE.SpotLight(0xffd6a0, 60, 14, 0.42, 0.7, 1.2);
  spot.castShadow = !lowPower;
  scene.add(spot, spot.target);

  const paint = () => {
    const top = Math.min(state.streak * PER, N); // state.streak = levels reached
    for (let i = 0; i < N; i++) {
      const on = i < top, pausedHere = state.paused && i >= top - PER && i < top;
      steps.setColorAt(i, on ? litBoard : board);
      nosing.setColorAt(i, pausedHere ? held : lamp);
      dummy.position.copy(at(i)).add(new THREE.Vector3(0, 0.13, 0.41));
      dummy.scale.set(on ? 1 : 0.0001, 1, 1);
      dummy.updateMatrix();
      nosing.setMatrixAt(i, dummy.matrix);
      dummy.position.copy(at(i)); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      steps.setMatrixAt(i, dummy.matrix);
    }
    steps.instanceColor.needsUpdate = nosing.instanceColor.needsUpdate = true;
    steps.instanceMatrix.needsUpdate = nosing.instanceMatrix.needsUpdate = true;
    target.copy(top ? at(top - 1).add(new THREE.Vector3(0, 0.3, 0)) : start);
    marker.material.color.set(state.paused ? C.dust : C.tungsten);
  };
  paint();
  bus.addEventListener('streak', paint);
  bus.addEventListener('paused', paint);

  return {
    update(dt, f) {
      steps.visible = nosing.visible = marker.visible = f > 1.45 && f < 3.2; // keep the stairs out of other acts' shots
      for (const k of ['x', 'y', 'z']) marker.position[k] = damp(marker.position[k], target[k], 8, dt);
      spot.position.set(marker.position.x - 2, marker.position.y + 6, marker.position.z + 3.5);
      spot.target.position.copy(marker.position);
    },
  };
}
