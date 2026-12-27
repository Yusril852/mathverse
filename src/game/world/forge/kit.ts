import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const ink = "#263448",
  iron = "#4c6075",
  steel = "#8396a4",
  copper = "#cf6935",
  gold = "#ffb331",
  amber = "#ff891a",
  ivory = "#fff4db",
  mint = "#50ffbf",
  dark = "#142237";
const sun = new T.Vector3(0.56, 0.79, 0.38).normalize();

// Panggang gradasi dan arah cahaya ke warna vertex. Satu draw call per kelompok gerak.
export function kit() {
  const shapes: T.BufferGeometry[] = [];
  function part(g: T.BufferGeometry, c: string, x: number, y: number, z: number) {
    const base = new T.Color(c),
      pos = g.getAttribute("position"),
      norm = g.getAttribute("normal");
    const rgb = new Float32Array(pos.count * 3);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const n = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(norm, i);
      const v = (pos.getY(i) - min.y) / (max.y - min.y || 1);
      const intensity = (0.51 + 0.68 * Math.max(0, n.dot(sun)) + 0.13 * n.y) * (0.83 + 0.25 * v);
      rgb[3 * i] = base.r * intensity * 1.08;
      rgb[3 * i + 1] = base.g * intensity;
      rgb[3 * i + 2] = base.b * (0.15 + 0.92 * intensity);
    }
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    shapes.push(g.translate(x, y, z));
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    tilt = 0,
    yaw = 0,
  ) {
    const g = new T.BoxGeometry(w, h, d);
    if (tilt) g.rotateZ(tilt);
    if (yaw) g.rotateY(yaw);
    part(g, c, x, y, z);
  }
  function disc(x: number, y: number, z: number, r: number, d: number, c: string, segments = 10) {
    part(new T.CylinderGeometry(r, r, d, segments).rotateX(Math.PI / 2), c, x, y, z);
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    c: string,
    segments = 32,
  ) {
    part(new T.RingGeometry(r - width, r, segments), c, x, y, z);
  }
  function beam(x: number, y: number, x2: number, y2: number, z: number, w: number, c: string) {
    box(
      (x + x2) / 2,
      (y + y2) / 2,
      z,
      Math.hypot(x2 - x, y2 - y),
      w,
      w,
      c,
      Math.atan2(y2 - y, x2 - x),
    );
  }
  function finish(parent: T.Object3D, name: string, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(
      mergeGeometries(shapes),
      new T.MeshBasicMaterial({ vertexColors: true }),
    );
    shapes.forEach((g) => g.dispose());
    shapes.length = 0;
    mesh.position.set(x, y, z);
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  }
  return { part, box, disc, ring, beam, finish };
}
export type Kit = ReturnType<typeof kit>;
