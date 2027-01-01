import * as THREE from "three";

/** Pencahayaan ringan (tanpa shadow map) agar aman untuk HP Android kelas bawah. */
export function addLighting(scene: THREE.Scene, forge = false, sky = false, coast = false): void {
  scene.add(
    new THREE.HemisphereLight(
      sky ? "#e4e3ff" : coast ? "#cef8ff" : "#cfe8ff",
      forge ? "#dcb797" : sky ? "#947fbb" : coast ? "#578f80" : "#667956",
      forge ? 2.15 : 1.05,
    ),
  );
  const sun = new THREE.DirectionalLight(
    forge ? "#ffe0b5" : sky ? "#fff4ff" : "#fff3d0",
    forge ? 2.4 : 0.8,
  );
  sun.position.set(12, 24, 10);
  scene.add(sun);
}
