import * as THREE from "three";
import { glyphTexture } from "./textures";

export interface Markers {
  object: THREE.Points;
  update: (t: number) => void;
}

/** Penanda "?" kecil di atas benda yang bisa ditanyai. Semuanya satu draw call. */
export function createMarkers(points: { x: number; y: number; z: number }[]): Markers {
  const pos = new Float32Array(points.length * 3);
  const apply = (t: number) => {
    points.forEach((p, i) => {
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y + Math.sin(t * 2 + i) * 0.12;
      pos[i * 3 + 2] = p.z;
    });
  };
  apply(0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const object = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: glyphTexture("?"),
      size: 1.2,
      transparent: true,
      alphaTest: 0.1,
      depthWrite: false,
    }),
  );
  object.frustumCulled = false;
  return {
    object,
    update: (t) => {
      apply(t);
      geo.getAttribute("position").needsUpdate = true;
    },
  };
}
