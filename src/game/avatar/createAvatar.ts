import * as THREE from "three";

function box(w: number, h: number, d: number, color: string, x: number, y: number, z: number) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color }),
  );
  m.position.set(x, y, z);
  return m;
}

/** Avatar voxel dasar. Animasi dan kustomisasi item menyusul di Phase 2 dan 5. */
export function createAvatar(shirtColor: string): THREE.Group {
  const g = new THREE.Group();
  g.add(box(0.9, 0.9, 0.9, "#f1c27d", 0, 2.1, 0));
  g.add(box(0.96, 0.3, 0.96, "#3b2a1a", 0, 2.65, 0));
  g.add(box(1, 1.1, 0.6, shirtColor, 0, 1.1, 0));
  g.add(box(0.35, 1, 0.35, "#f1c27d", -0.7, 1.1, 0));
  g.add(box(0.35, 1, 0.35, "#f1c27d", 0.7, 1.1, 0));
  g.add(box(0.4, 0.9, 0.4, "#243b8a", -0.25, 0.1, 0));
  g.add(box(0.4, 0.9, 0.4, "#243b8a", 0.25, 0.1, 0));
  return g;
}
