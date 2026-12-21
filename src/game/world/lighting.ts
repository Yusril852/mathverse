import * as THREE from "three";

/** Pencahayaan ringan (tanpa shadow map) agar aman untuk HP Android kelas bawah. */
export function addLighting(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight("#cfe8ff", "#4a6a3a", 0.95));
  const sun = new THREE.DirectionalLight("#fff3d0", 0.8);
  sun.position.set(12, 24, 10);
  scene.add(sun);
}
