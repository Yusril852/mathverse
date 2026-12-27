import * as THREE from "three";

/** Pencahayaan ringan (tanpa shadow map) agar aman untuk HP Android kelas bawah. */
export function addLighting(scene: THREE.Scene, forge = false): void {
  scene.add(
    new THREE.HemisphereLight("#cfe8ff", forge ? "#dcb797" : "#4a6a3a", forge ? 2.15 : 0.95),
  );
  const sun = new THREE.DirectionalLight("#fff3d0", forge ? 2.4 : 0.8);
  sun.position.set(12, 24, 10);
  scene.add(sun);
}
