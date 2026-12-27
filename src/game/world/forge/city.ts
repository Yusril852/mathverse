import * as T from "three";
import type { Collider } from "../../engine/collision";
import { kit, type Kit, ink, steel, amber, gold, ivory, iron, copper, mint, dark } from "./kit";
import { roads, plazas, discoveries, notes, heightAt } from "./plan";
import { skyline } from "./district";

// Mark two-unit cells once. Both the quay mesh and the collision boundary use this mask.
const cells = new Set<number>();
function pave(x: number, z: number, w: number, d: number) {
  for (let i = 1; i < 180; i += 2)
    for (let j = 1; j < 180; j += 2)
      if (Math.abs(x - i) <= w && Math.abs(z - j) <= d) cells.add(i * 200 + j);
}
roads.forEach((r, i) =>
  r.slice(1).forEach(([x, z], j) => {
    const [a, b] = r[j]!,
      radius = i < 4 ? 4 : 3;
    pave((x + a) / 2, (z + b) / 2, Math.abs(a - x) / 2 + radius, Math.abs(b - z) / 2 + radius);
  }),
);
for (const [x, z] of plazas) pave(x, z, x === 90 ? 6 : 9, z === 168 ? 5 : 8);
pave(33, 160, 14, 4);
pave(22, 116, 9, 9);
pave(88, 14, 10, 8);
pave(158, 110, 9, 7);
export function onRoad(x: number, z: number) {
  return cells.has((2 * Math.floor(x / 2) + 1) * 200 + 2 * Math.floor(z / 2) + 1);
}
function districtBuilding(
  k: Kit,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  style: number,
) {
  const { box, beam } = k;
  const color = [copper, "#45748b", "#356d69", "#935445"][style % 4]!;
  box(x, h / 2 - 2, z, w, h + 4, d, color);
  box(x, h, z, w + 0.45, 0.45, d + 0.45, ink);
  box(x, h - 0.46, z, w + 0.1, 0.28, d + 0.1, style % 2 ? mint : gold);
  for (const s of [-1, 1]) {
    const front = z + (s * d) / 2;
    box(x, h * 0.58, front, w - 0.9, 1.6, 0.18, dark);
    for (let j = -1; j <= 1; j++)
      box(
        x + w * j * 0.28,
        h * 0.58,
        front + s * 0.12,
        w * 0.22,
        1.22,
        0.1,
        style % 2 ? "#7fd5ef" : "#ffe19b",
      );
    box(x, 1.65, front, 3.5, 3.4, 0.36, ink);
    for (let j = 0; j < 5; j++) box(x, 0.48 + j * 0.56, front + s * 0.23, 3, 0.5, 0.12, iron);
    box(x + s * w * 0.46, h / 2, z, 0.45, h, d + 0.4, iron);
    if (style % 2) box(x + s * w * 0.25, h + 0.85, z, w * 0.54, 0.42, d + 0.26, copper, -s * 0.28);
  }
  if (style % 2 === 0) {
    box(x - 1, h + 2, z, 1.53, 4, 1.53, iron);
    for (let j = 0; j < 2; j++) box(x - 1, h + 3 + j, z, 1.71, 0.46, 1.71, amber);
  } else {
    beam(x - 1, h * 0.58 - 1, x + 1, h * 0.58 + 1, z + d * 0.5 + 0.26, 0.12, steel);
  }
}
function crane(k: Kit, x: number, z: number, h: number) {
  const { box, beam } = k;
  for (const s of [-1, 1]) box(x + s, h / 2, z, 0.38, h, 0.53, amber);
  for (let j = 0; j < h / 2; j++) beam(x - 1, j * 2, x + 1, (j + 1) * 2, z, 0.2, gold);
  box(x + 3, h, z, 14, 0.68, 1.2, amber);
  box(x - 2, h + 1.1, z, 3, 1.6, 2, iron);
  box(x + 1, h + 1, z, 2, 1.6, 1.8, "#3a8eab");
  beam(x, h + 3, x + 9, h + 0.4, z, 0.15, ink);
  box(x + 8, h - 2, z, 0.14, 4, 0.1, ink);
  box(x + 8, h - 4, z, 1, 0.7, 0.65, gold);
}
function object(k: Kit, id: number) {
  const { box, disc } = k;
  if (notes[id]![1].includes(" · ")) {
    for (const s of [-1, 1]) {
      box(s * 0.27, 0.36, 0, 0.37, 0.72, 0.42, ink);
      box(0.64 * s, 1, 0, 0.24, 0.58, 0.39, steel);
    }
    box(0, 1, 0, 1, 0.9, 0.6, id % 2 ? copper : "#22ac97");
    box(0, 1.88, 0, 1.25, 0.87, 0.95, ivory);
    box(0, 1.85, 0, 1.06, 0.57, 1.04, dark);
    for (const s of [-1, 1])
      for (const d of [-1, 1]) box(s * 0.24, 1.87, d * 0.53, 0.14, 0.19, 0.06, mint);
    box(0, 2.39, 0, 1.4, 0.22, 1.12, gold);
  } else {
    box(0, 0.57, 0, 1.37, 1.14, 1.37, ink);
    box(0, 0.2, 0, 1.45, 0.21, 1.45, copper);
    box(0, 1.25, 0, 1.25, 0.22, 1.25, steel);
    if (id % 3 === 0) {
      box(0, 1.79, 0, 0.91, 0.91, 0.91, amber);
      box(0, 1.8, 0, 0.18, 1, 0.97, ivory);
    } else {
      disc(0, 1.76, 0, 0.57, 0.37, copper);
      disc(0, 1.76, 0, 0.34, 0.41, gold);
      box(0, 1.76, 0, 0.89, 0.13, 0.46, ink, id * 0.6);
    }
  }
}
export function city(scene: T.Scene, walls: Collider[]) {
  const sky = skyline(scene);
  function solid(x: number, z: number, w: number, d: number, top: number) {
    walls.push({
      kind: "box",
      minX: x - 90 - w / 2,
      maxX: x - 90 + w / 2,
      minZ: z - 90 - d / 2,
      maxZ: z - 90 + d / 2,
      top,
    });
  }
  const zones = new Map<number, Kit>();
  const zone = (x: number, z: number) => {
    const id = Math.floor(x / 30) * 10 + Math.floor(z / 30);
    if (!zones.has(id)) zones.set(id, kit());
    return zones.get(id)!;
  };
  const base = kit(),
    { box } = base;
  // Reflections from the quay lights and low, moving supply boats.
  const boats = [
    [34, 134],
    [74, 42],
    [144, 86],
  ].map(([x, z], i) => {
    const hull = kit();
    hull.box(0, 0.18, 0, 4.7, 0.81, 2.13, ink);
    hull.box(0, 0.63, 0, 4.84, 0.24, 2.17, ivory);
    hull.box(1, 1.26, 0, 1.57, 1.14, 1.6, amber);
    hull.box(1, 1.36, 0, 1.6, 0.46, 1.66, dark);
    hull.box(1, 1.99, 0, 1.88, 0.24, 1.82, ivory);
    for (const s of [-1, 1])
      hull.box(-0.99, 1.06, s * 0.46, 1.51, 0.71, 0.83, i === 1 ? gold : copper);
    return hull.finish(scene, "tug-" + i, x! - 90, -2, z! - 90);
  });
  for (let i = 0; i < 340; i++)
    box(
      ((i * 43) % 178) - 90,
      -1.99,
      ((i * 61) % 171) - 88,
      0.71 + (i % 5) * 0.41,
      0.03,
      0.15,
      i % 2 ? "#68deeb" : "#37c1d6",
    );
  box(0, -2.16, 0, 232, 0.28, 232, "#19b4c8");
  // Tiled paving follows the same height function as avatar, camera and shadow.
  const borders = new Map<string, number[]>();
  const instances: T.Matrix4[] = [];
  const paving = new Map<Kit, { points: number[]; colors: number[]; indices: number[] }>();
  for (const index of cells) {
    const x = Math.floor(index / 200),
      z = index % 200,
      k = zone(x, z);
    if (!paving.has(k)) paving.set(k, { points: [], colors: [], indices: [] });
    const { points, colors, indices } = paving.get(k)!;
    const j = points.length / 3;
    const color = new T.Color(
      (x + 3 * z) % 10 === 0 ? "#b5a39a" : (x + z) % 4 ? "#d5bfae" : "#cfb8a9",
    );
    for (const [u, v] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ] as const) {
      points.push(x - 90 + u, heightAt(x + u, z + v) - 0.005, z - 90 + v);
      colors.push(color.r, color.g, color.b);
    }
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3);
    const y = heightAt(x, z);
    for (const [u, v] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ] as const) {
      if (onRoad(x + 2 * u, z + 2 * v)) continue;
      const a = x + u - 90,
        b = z + v - 90;
      k.box(a, y / 2 - 1.18, b, u ? 0.24 : 2.03, y + 2.54, v ? 0.24 : 2.03, iron);
      k.box(a, y + 0.18, b, u ? 0.3 : 2, 0.19, v ? 0.3 : 2, gold);
      k.box(a, y + 0.88, b, u ? 0.12 : 2.03, 0.13, v ? 0.12 : 2.03, steel);
      if ((u ? z : x) % 16 === 1) {
        k.box(a, y + 1.36, b, 0.27, 2.66, 0.27, ink);
        k.box(a, y + 2.65, b, 0.55, 0.66, 0.55, "#fff495");
        for (const h of [2.3, 3]) k.box(a, y + h, b, 0.69, 0.13, 0.69, gold);
      }
      if ((u ? z : x) % 4 === 1) instances.push(new T.Matrix4().makeTranslation(a, y + 0.55, b));
      const key = u ? "x" + a : "z" + b;
      if (!borders.has(key)) borders.set(key, []);
      borders.get(key)!.push(u ? b : a);
    }
  }
  // Merge adjacent guard segments into long colliders.
  for (const [key, values] of borders) {
    values.sort((a, b) => a - b);
    const fixed = Number(key.slice(1)),
      vertical = key[0] === "x";
    for (let j = 0; j < values.length; j++) {
      const lo = values[j]! - 1;
      while (values[j + 1] === values[j]! + 2) j++;
      const hi = values[j]! + 1;
      walls.push({
        kind: "box",
        minX: vertical ? fixed - 0.12 : lo,
        maxX: vertical ? fixed + 0.12 : hi,
        minZ: vertical ? lo : fixed - 0.12,
        maxZ: vertical ? hi : fixed + 0.12,
        top: 8,
      });
    }
  }
  const posts = new T.InstancedMesh(
    new T.BoxGeometry(0.22, 1.1, 0.22),
    new T.MeshBasicMaterial({ color: ink }),
    instances.length,
  );
  instances.forEach((m, i) => posts.setMatrixAt(i, m));
  scene.add(posts);
  for (const [k, { points, colors, indices }] of paving) {
    const geom = new T.BufferGeometry();
    geom.setAttribute("uv", new T.BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
    geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    k.part(geom, "#ded0c4", 0, 0, 0);
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  }
  // The two freight lines and inspection paths have different edge markings.
  roads.forEach((r, i) =>
    r.slice(1).forEach(([x, z], j) => {
      const [a, b] = r[j]!,
        len = Math.hypot(x - a, z - b);
      for (let m = 2; m < len; m += 4) {
        const u = a + ((x - a) * m) / len,
          v = b + ((z - b) * m) / len;
        const k = zone(u, v);
        for (const side of [-1, 1]) {
          const X = u + (a === x ? 2.09 * side : 0),
            Z = v + (z === b ? 2.09 * side : 0);
          const line = new T.BoxGeometry(a === x ? 0.13 : 1.76, 0.036, z === b ? 0.13 : 1.76);
          line.rotateX(-Math.atan(heightAt(X, Z + 0.5) - heightAt(X, Z - 0.5)));
          line.rotateZ(Math.atan(heightAt(X + 0.5, Z) - heightAt(X - 0.5, Z)));
          k.part(line, i >= 4 ? mint : gold, X - 90, heightAt(X, Z) + 0.022, Z - 90);
        }
      }
    }),
  );
  // Cargo blocks, housing rows and trees are placed outside walkable cells.
  let serial = 0;
  for (let x = 5; x < 180; x += 10)
    for (let z = 5; z < 180; z += 10) {
      if (x > 79 && x < 102 && z > 94 && z < 126) continue;
      let clear = true;
      for (let i = -4; i <= 4; i += 2)
        for (let j = -4; j <= 4; j += 2) if (onRoad(x + i, z + j)) clear = false;
      if (!clear) continue;
      const k = zone(x, z),
        X = x - 90,
        Z = z - 90,
        h = heightAt(x, z);
      serial++;
      if (serial % 5 === 1 || (z > 135 && x < 65)) {
        districtBuilding(k, X, Z, 8, h + 6 + (serial % 6), 8, serial);
        solid(x, z, 8.4, 8.4, 13);
      } else if (serial % 5 === 3) {
        solid(x, z, 6, 6, 6);
        k.box(X, h / 2 - 1, Z, 8, h + 2, 8, iron);
        k.box(X, h, Z, 8, 0.58, 8, "#80bc47");
        k.box(X, h + 1.9, Z, 0.86, 4, 0.86, "#704733");
        k.box(X, h + 4, Z, 4.6, 2.35, 4.2, "#60a642");
        k.box(X + 0.44, h + 5.53, Z, 3, 1.3, 3.1, "#9ecb3b");
      } else if (serial % 5 === 0) {
        solid(x, z, 7, 4, 5);
        for (const dx of [-1.8, 1.8]) {
          k.box(X + dx, h / 2 + 1, Z, 3, h + 7, 4, iron);
          for (const y of [1, 3.8]) k.box(X + dx, h + y, Z, 3.18, 0.37, 4.18, copper);
          k.box(X + dx, h + 4.62, Z, 3.12, 0.23, 4.12, mint);
        }
      }
    }
  for (const [x, z] of [
    [25, 15],
    [67, 135],
    [137, 71],
    [157, 33],
    [37, 89],
    [41, 110],
  ] as const) {
    crane(zone(x, z), x - 90, z - 90, heightAt(x, z) + 14);
    solid(x, z, 2.3, 0.53, 14);
  }
  // Steel freight tracks on the elevated western quay.
  for (const [x, z, len] of [
    [12, 48, 39],
    [157, 133, 15],
    [90, 157, 12],
  ] as const) {
    const k = zone(x, z);
    for (let j = 0; j < len; j++) {
      const Z = z - len / 2 + j,
        h = heightAt(x, Z);
      k.box(x - 90, h + 0.013, Z - 90, 2.86, 0.024, 0.24, "#866051");
      for (const side of [-1, 1]) k.box(x - 90 + side, h + 0.068, Z - 90, 0.12, 0.13, 1.02, iron);
    }
  }
  // Loading yard with a hanging magnet, copper gantries and a secondary belt.
  const yard = zone(32, 116);
  for (const x of [31, 38]) {
    yard.box(x - 90, 5, 26, 0.58, 10, 0.58, ink);
    solid(x, 116, 0.58, 0.58, 10);
    for (const y of [3, 8, 10]) yard.box(x - 90, y, 26, 0.81, 0.25, 0.8, gold);
  }
  yard.box(-55.5, 9.6, 26, 7, 0.69, 0.72, amber);
  for (const x of [-56, -55]) yard.box(x, 7.9, 26, 0.12, 3.4, 0.14, dark);
  yard.box(-55.5, 6.23, 26, 2.3, 0.47, 0.98, iron);
  for (let j = 0; j < 3; j++)
    yard.box(-55.5 + j * 1.38, 5.29 - j * 1.32, 26, 1.26, 1.26, 1.26, j === 1 ? gold : copper);
  yard.box(-55.5, 2.78, 26, 7, 1.46, 2.7, ink);
  for (let i = 0; i < 10; i++)
    yard.disc(-58.6 + i * 0.69, 3.27, 27.39, 0.24, 0.12, i % 2 ? gold : steel);
  solid(34.5, 116, 7, 2.8, 3);
  for (let j = 0; j < 5; j++) {
    const x = -63 + j * 0.69;
    yard.box(x, 2.92, 21, 0.62, 1.84, 0.98, j % 2 ? gold : copper);
    yard.box(x, 4.3, 21, 0.62, 0.92, 0.98, j % 2 ? copper : gold);
  }
  // A high turbine on the roof gives the west district a readable silhouette.
  yard.box(-69, 12, 23, 0.65, 4, 0.72, iron);
  yard.disc(-69, 14.1, 23, 2.23, 0.49, ink, 16);
  yard.ring(-69, 14.1, 23.31, 2, 0.4, gold, 20);
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5;
    yard.box(-69 + 2 * Math.sin(a), 14.1 + 2 * Math.cos(a), 23.3, 0.5, 0.64, 0.27, gold, -a);
  }
  for (const a of [-0.75, 0.75]) yard.box(-69, 14.1, 23.4, 0.34, 2.24, 0.22, mint, a);

  for (let i = 0; i < 38; i++) {
    const angle = (i * Math.PI) / 19,
      x = 123 * Math.cos(angle),
      z = 123 * Math.sin(angle);
    box(x, 3, z, 21, 13 + (i % 8), 21, "#648697");
    box(x, 10 + (i % 8) * 0.5, z, 21.1, 1, 21.1, "#86b655");
  }
  // Gate, viaduct and service pipes.
  for (const s of [-1, 1]) {
    box(s * 5, 3.6, 73, 1.5, 7.2, 1.7, ink);
    box(s * 5, 3.65, 73.88, 0.41, 5.7, 0.14, mint);
    for (const y of [0.65, 6.5]) box(s * 5, y, 73, 1.83, 0.6, 2, gold);
    box(s * 5, 7.54, 73, 0.88, 0.85, 0.88, "#fff3a2");
    walls.push({
      kind: "box",
      minX: s * 5 - 0.75,
      maxX: s * 5 + 0.75,
      minZ: 72.1,
      maxZ: 73.9,
      top: 8,
    });
  }
  box(0, 6.5, 73, 10, 1.02, 1.17, iron);
  box(0, 6.5, 73.62, 8, 0.36, 0.16, amber);
  base.disc(0, 6.5, 73.8, 1.47, 0.4, gold, 12);
  base.disc(0, 6.5, 74.07, 1.13, 0.29, dark);
  for (const s of [-1, 1]) box(0, 6.5, 74.25, 0.24, 1.61, 0.15, mint, s * 0.79);
  for (const [x, z, length, h] of [
    [90, 130, 52, 8],
    [25, 61, 42, 13],
    [130, 36, 35, 16],
    [148, 134, 38, 10],
  ] as const) {
    const k = zone(x, z);
    for (let j = -1; j <= 1; j++) {
      k.box(x - 90, h + j * 0.92, z - 90, length, 0.69, 0.75, j ? copper : iron);
      for (let m = 1; m < length; m += 6)
        k.box(x - 90 - length / 2 + m, h + j * 0.92, z - 90, 0.19, 0.92, 0.96, gold);
    }
    for (const side of [-1, 1]) {
      const X = x + side * (length / 2 - 0.3);
      if (!onRoad(X, z)) {
        k.box(X - 90, h / 2 - 1, z - 90, 1, h + 2, 1, iron);
        solid(X, z, 1, 1, 9);
      }
    }
  }
  for (const [x, z] of [
    [30, 159],
    [41, 159],
    [23, 159],
    [35, 159],
  ] as const) {
    solid(x, z, 4, 1.5, 3);
    const k = zone(x, z);
    for (const s of [-1, 1]) k.box(x - 90 + s * 2, 1.41, z - 90, 0.23, 3, 0.24, ink);
    for (let j = -2; j <= 2; j++) k.box(x - 90 + j, 3, z - 90, 1, 0.36, 3, j % 2 ? ivory : amber);
    k.box(x - 90, 0.63, z - 90, 4, 1.25, 1.5, copper);
    for (let j = -1; j <= 1; j++) k.box(x - 90 + j, 1.7, z - 90, 0.8, 0.8, 0.8, j ? gold : mint);
  }
  base.finish(scene, "canal-and-gate");
  const batches = Array.from(zones, ([id, k]) => ({
    mesh: k.finish(scene, "quay-" + id),
    x: Math.floor(id / 10) * 30 - 75,
    z: (id % 10) * 30 - 75,
  }));
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let elapsed = 0;
  const signals = discoveries.map(([x, z], id) => {
    const k = kit();
    object(k, id);
    const body = k.finish(scene, "inspection-" + id, x - 90, heightAt(x, z), z - 90);
    const lamp = kit();
    lamp.box(0, 0, 0, 0.39, 0.39, 0.39, gold, 0.785);
    const light = lamp.finish(scene, "signal-" + id, x - 90, heightAt(x, z) + 2.98, z - 90);
    const human = notes[id]![1].includes(" · ");
    const actuator = kit();
    if (!human) {
      if (id % 3 === 0) actuator.box(0, 0, 0, 1.09, 0.15, 1.05, ink);
      else {
        actuator.box(0, 0, 0, 0.12, 0.91, 0.49, ivory);
        actuator.disc(0, 0, 0, 0.18, 0.57, dark);
      }
    }
    const lever = human
      ? null
      : actuator.finish(
          scene,
          "lever-" + id,
          x - 90,
          heightAt(x, z) + (id % 3 === 0 ? 2.28 : 1.76),
          z - 90,
        );
    return { body, light, lever, active: false };
  });
  return {
    activate(id: string) {
      const n = Number(id.split("-")[1]),
        device = signals[n];
      if (!device) return;
      device.active = true;
      device.light.material.color.setRGB(0.15, 2, 6);
      device.light.rotation.z = 0.785;
      if (device.lever) {
        if (n % 3 === 0) device.lever.rotation.x = -1.2;
        else device.lever.rotation.z = Math.PI * 0.5;
      }
    },
    update(x: number, z: number, dt: number) {
      if (!reduced) elapsed += dt;
      boats.forEach((boat, i) => {
        boat.position.y = -2 + 0.09 * Math.sin(elapsed * 2 + i);
        boat.rotation.z = 0.03 * Math.cos(elapsed * 2 + i);
      });
      signals.forEach(({ body, light, lever, active }, i) => {
        const dx = x - body.position.x,
          dz = z - body.position.z;
        const near = dx * dx + dz * dz < 44 * 44;
        body.visible = light.visible = near;
        if (lever) lever.visible = near;
        if (!near) return;
        light.position.y = body.position.y + 2.98 + 0.13 * Math.sin(elapsed * 2.8 + i);
        if (!lever) body.rotation.y = Math.atan2(dx, dz);
        if (active && lever && i % 3 !== 0) lever.rotation.z = 1.57 + 0.17 * Math.sin(elapsed * 5);
      });
      sky.position.set(x, 0, z);
      for (const b of batches) b.mesh.visible = Math.abs(x - b.x) < 75 && Math.abs(z - b.z) < 75;
    },
  };
}
