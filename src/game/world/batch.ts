import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Menggabungkan benda statis berwarna sama menjadi satu mesh agar draw call hemat.
 * Warna berawalan "!" memakai bahan tanpa bayangan (bercahaya).
 */
export class StaticBatch {
  private readonly groups = new Map<string, THREE.BufferGeometry[]>();

  mesh(geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number): void {
    geo.translate(x, y, z);
    const list = this.groups.get(color) ?? [];
    list.push(geo);
    this.groups.set(color, list);
  }

  box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, rotY = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rotY) g.rotateY(rotY);
    this.mesh(g, color, x, y, z);
  }

  flush(scene: THREE.Scene): void {
    for (const [key, list] of this.groups) {
      const merged = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      const glow = key.startsWith("!");
      const color = glow ? key.slice(1) : key;
      scene.add(
        new THREE.Mesh(
          merged,
          glow ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshLambertMaterial({ color }),
        ),
      );
    }
    this.groups.clear();
  }
}
