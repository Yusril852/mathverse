import * as T from "three";
import { kit, type Kit } from "../forge/kit";
import type { Collider } from "../../engine/collision";
import {
  BRIDGE_CENTER_X,
  BRIDGE_HALF_LENGTH,
  BRIDGE_Z,
  gates,
  promenades,
  type Point,
} from "./plan";
import { block, gold, lamp, night, planter, sign, stone, stoneDark, trees } from "./props";

function strip(k: Kit, a: Point, b: Point, width: number, color: string, y: number, join = true) {
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  k.box((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, length, 0.035, width, color, 0, -angle);
  if (join) k.part(new T.CylinderGeometry(width / 2, width / 2, 0.035, 10), color, b[0], y, b[1]);
}

function floor(k: Kit, x1: number, x2: number, z1: number, z2: number, color: string) {
  k.box((x1 + x2) / 2, -0.14, (z1 + z2) / 2, x2 - x1, 0.25, z2 - z1, color);
}

function boardwalk(k: Kit, colliders: Collider[], x: number, z: number) {
  for (let i = 0; i < 12; i++)
    k.box(x - 1.98 + i * 0.36, 0.075, z, 0.356, 0.062, 3.8, i % 3 ? "#eadbc3" : "#c9ba9f");
  for (const s of [-1, 1]) {
    const side = z + s * 1.98;
    k.box(x, 0.1, side, 4.75, 0.41, 0.22, stoneDark);
    k.box(x, 1.04, side, 4.75, 0.22, 0.22, stone);
    k.box(x, 1.16, side, 4.81, 0.085, 0.23, gold);
    for (let i = 0; i < 6; i++) k.box(x - 2.06 + i * 0.82, 0.56, side, 0.17, 1.12, 0.16, stone);
    block(colliders, x, side, 4.72, 0.23, 1.21);
  }
}

function canal(k: Kit, colliders: Collider[], x: number, z1: number, z2: number) {
  k.box(x, -0.54, (z1 + z2) / 2, 3, 0.04, z2 - z1 + 0.12, "#24b5d1");
  for (let i = 0; i < 13; i++) {
    const z = z1 + 0.25 + (i * (z2 - z1 - 0.5)) / 13;
    k.box(x + ((i % 3) - 1) * 0.62, -0.51, z, 0.54 + (i % 2) * 0.43, 0.012, 0.052, "#a0edf2");
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 1.49, -0.105, (z1 + z2) / 2, 0.23, 0.42, z2 - z1, stoneDark);
    k.box(x + s * 1.56, 0.28, (z1 + z2) / 2, 0.15, 0.12, z2 - z1, gold);
  }
  // Batas berimpit dengan bibir kanal yang terlihat.
  block(colliders, x, (z1 + z2) / 2, 2.89, z2 - z1, 0.72);
}

function fountain(scene: T.Scene, colliders: Collider[]) {
  const k = kit();
  k.part(new T.CylinderGeometry(2.35, 2.5, 0.19, 16), stoneDark, 0, 0.095, 0);
  k.part(new T.CylinderGeometry(2.38, 2.38, 0.63, 16), stone, 0, 0.43, 0);
  k.part(new T.CylinderGeometry(2.24, 2.24, 0.034, 16), "#35b9dd", 0, 0.77, 0);
  k.part(new T.TorusGeometry(2.35, 0.09, 5, 16).rotateX(Math.PI / 2), gold, 0, 0.8, 0);
  k.part(new T.TorusGeometry(1.6, 0.012, 4, 16).rotateX(Math.PI / 2), "#aaf5ef", 0, 0.797, 0);
  k.part(new T.CylinderGeometry(0.78, 1.04, 0.4, 10), gold, 0, 0.93, 0);
  k.part(new T.TorusGeometry(1.66, 0.12, 7, 26), gold, 0, 2.76, 0);
  k.part(new T.TorusGeometry(1.64, 0.042, 6, 26), "#ffe18b", 0, 2.76, 0.1);
  for (let i = 0; i < 3; i++) {
    const h = 0.38 + i * 0.29;
    k.box((i - 1) * 0.48, 1.46 + h / 2, 0.13, 0.37, h, 0.36, i % 2 ? "#7af0d8" : "#4ec7db");
    k.box((i - 1) * 0.48, 1.49 + h, 0.13, 0.41, 0.072, 0.39, "#b2f7e4");
  }
  k.finish(scene, "Monumen matematika");
  const prism = new T.Mesh(
    new T.OctahedronGeometry(0.74),
    new T.MeshLambertMaterial({ color: "#ca78f8", flatShading: true, emissive: "#42285f" }),
  );
  prism.scale.set(1, 1.34, 1);
  prism.position.set(0, 3.2, 0.12);
  scene.add(prism);
  colliders.push(
    { kind: "circle", x: 0, z: 0, r: 2.42, top: 0.85 },
    { kind: "circle", x: 0, z: 0, r: 0.55, top: 4.4 },
  );
  return (t: number) => {
    prism.rotation.y = 0.56 * t;
    prism.position.y = 3.2 + 0.12 * Math.sin(t * 1.4);
  };
}

export function plaza(scene: T.Scene, colliders: Collider[]) {
  const ground = kit(),
    p = kit(),
    park = kit();
  ground.box(0, -1.3, 0, 68, 1.3, 68, "#70894b");
  floor(ground, -34, -14, -34, 34, "#83a652");
  floor(ground, 14, 34, -34, 34, "#87a958");
  floor(ground, -11, 11, -34, 34, "#8fac59");
  for (const [x1, x2] of [
    [-14, -11],
    [11, 14],
  ] as const) {
    floor(ground, x1, x2, -34, -12, "#7d9f50");
    floor(ground, x1, x2, 1, 34, "#91af5a");
  }
  for (const s of [-1, 1]) {
    canal(p, colliders, s * 12.5, -12, -7.65);
    canal(p, colliders, s * 12.5, -1.44, 1);
  }
  ground.finish(scene, "Fondasi plaza dan kanal");

  const tiles = ["#e1cdb0", "#e8d7bd", "#f0dfc2", "#dbcaab"];
  for (let xi = -7; xi <= 7; xi++)
    for (let zi = -8; zi <= 7; zi++) {
      const x = xi * 1.58,
        z = zi * 1.58;
      if (
        (Math.abs(x) + 0.79 > 11 && z < 1.75 && z > -12.8) ||
        Math.abs(x) * 0.32 + Math.abs(z - 2) > 14.5
      )
        continue;
      const shade = Math.abs(xi * 19 + zi * 11 + xi * zi) % 4;
      p.box(x, -0.01, z, 1.555, 0.026, 1.555, tiles[shade]!);
    }

  for (const path of promenades)
    path.slice(1).forEach((b, i) => {
      strip(p, path[i]!, b, 2.1, "#bfae8e", 0.017);
    });
  for (const gate of gates) {
    const path = gate.path;
    path.slice(1).forEach((b, i) => {
      const a = path[i]!;
      const bridgeSegment = a[1] === BRIDGE_Z && b[1] === BRIDGE_Z;
      const innerBank = BRIDGE_CENTER_X - BRIDGE_HALF_LENGTH;
      if (bridgeSegment && Math.abs(a[0]) === innerBank) return;
      const join = !(bridgeSegment && Math.abs(b[0]) === innerBank);
      strip(p, a, b, 3.6, "#f4e3c4", 0.037, join);
      if (i !== 0 && gate.id === "gate-aljabar") {
        const side = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (const s of [-1, 1]) {
          const dx = ((s * (b[1] - a[1])) / side) * 1.28,
            dz = ((-s * (b[0] - a[0])) / side) * 1.28;
          strip(p, [a[0] + dx, a[1] + dz], [b[0] + dx, b[1] + dz], 0.19, gate.color, 0.06, join);
        }
      }
    });
  }
  for (const s of [-1, 1]) boardwalk(p, colliders, s * BRIDGE_CENTER_X, BRIDGE_Z);
  p.finish(scene, "Ubin dan tiga jalur portal");

  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [6.95, 9.8],
      [10.35, 5.96],
      [6.7, -7.2],
      [20, -2.2],
      [22.25, 2.45],
      [25.7, 7.85],
      [4.42, 22.7],
      [23, -17.2],
      [7.5, -13.6],
    ]) {
      planter(park, s * x!, z!, 2.45, 1.33, s < 0 ? "#dda3f1" : "#ffdc68");
      block(colliders, s * x!, z!, 2.6, 1.45, 0.64);
    }
    for (const [x, z] of [
      [3.05, 10],
      [6.6, 4.65],
      [10.43, -1.5],
      [15.19, -7.9],
      [17.0, 5.3],
      [20.9, -8.22],
      [5.4, 15.2],
      [3.3, -14.2],
    ]) {
      lamp(park, s * x!, z!);
      block(colliders, s * x!, z!, 0.46, 0.46, 2.5);
    }
    const x = s * 4.55;
    park.box(x, 1.2, 8.6, 0.16, 2.4, 0.17, night);
    park.box(x, 2.15, 8.6, 2.56, 0.63, 0.2, night);
    sign(
      scene,
      s < 0 ? "◀ GEOMETRI" : "STATISTIKA ▶",
      x,
      2.15,
      8.708,
      2.53,
      s < 0 ? "#d095f0" : "#47cee9",
    );
  }
  park.box(-0.95, 1.02, 5.12, 0.15, 2.05, 0.15, night);
  park.box(-0.95, 2.19, 5.12, 2.37, 0.61, 0.19, night);
  sign(scene, "↑ ALJABAR", -0.95, 2.19, 5.223, 2.36, "#75f1b8");
  block(colliders, -0.95, 5.12, 0.24, 0.24, 2.5);
  for (const s of [-1, 1]) block(colliders, s * 4.55, 8.6, 0.22, 0.22, 2.5);
  // Gapura plaza memberi bingkai monumen tanpa menghalangi jalur pejalan.
  for (const side of [-1, 1]) {
    park.box(side * 5.2, 3.4, 3, 0.65, 6.8, 0.65, stone);
    park.box(side * 5.2, 0.3, 3, 1, 0.6, 1, stoneDark);
    block(colliders, side * 5.2, 3, 0.7, 0.7, 6.8);
  }
  park.box(0, 6.8, 3, 11, 0.65, 0.7, stone);
  park.box(0, 7.2, 3, 11.2, 0.16, 0.8, gold);
  // Gazebo pengajar, terbuka ke lintasan dari spawn.
  for (const [x, z] of [
    [2.3, 3.76],
    [5.63, 5.25],
    [5.66, 7.62],
  ] as const) {
    park.box(x, 2.67, z, 0.23, 5.34, 0.23, "#855335");
    block(colliders, x, z, 0.3, 0.3, 5.3);
  }
  for (let i = 0; i < 9; i++) park.box(2.16 + i * 0.47, 5.35, 5.4, 0.24, 0.27, 4.74, "#b37b49");
  park.box(4, 5.19, 4, 4.45, 0.3, 0.28, "#744936");
  park.box(4, 5.19, 7.26, 4.45, 0.3, 0.28, "#744936");
  lamp(park, 5.24, 6.98, 1.04);
  park.finish(scene, "Taman dan perabot Nexus");

  trees(scene, colliders, [
    [-8.8, 11.85, 6.1, true],
    [9.35, 12, 5.8],
    [-9.12, 18, 4.9],
    [9.2, 18, 4.8],
    [-18, 1.62, 4.7, true],
    [18.6, 1.4, 4.7],
    [-26.4, 1.53, 5.7, true],
    [26.6, 1.28, 5.4],
    [-21.2, -5.84, 4.4, true],
    [22.5, -4.8, 4.3],
    [-8.3, -10.4, 4.6],
    [8.2, -10.35, 4.8],
    [-30, -15, 6, true],
    [29, -16, 5.4],
    [-25, -23.1, 5.65, true],
    [26, -23.4, 5.35],
    [-11.7, -25, 5.43],
    [13, -25, 5.05],
    [-7.9, -22.8, 3.8],
    [9.1, -25.6, 3.54],
    [-30, 15, 6.2],
    [30.2, 15.25, 6],
    [-25, 24, 4.75],
    [24.1, 24.6, 4.8],
    [-6.89, 26, 4.7],
    [6.89, 26, 4.76],
  ]);

  const backdrop = kit();
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 7.5,
      z = -40 - (i % 3) * 2.9;
    const h = 3.3 + (i % 4) * 1.48;
    backdrop.box(x, h * 0.5 - 1, z, 7.6, h, 6.4, "#799999");
    backdrop.box(x, h - 0.8, z, 7.8, 0.41, 6.57, "#94b285");
    backdrop.box(x - 0.7, h + 0.45, z, 4.4, 1.78, 4.7, "#89a8a8");
    backdrop.box(x - 0.7, h + 1.37, z, 4.56, 0.31, 4.8, "#aac497");
    if (i % 2 === 0) {
      const cy = 14 + (i % 3) * 2.9;
      backdrop.box(x, cy, z - 4, 5.75, 0.66, 2.6, "#effaff");
      backdrop.box(x + 0.42, cy + 0.61, z - 4.2, 3.5, 0.63, 2.43, "#faffff");
    }
  }
  backdrop.finish(scene, "Siluet dan awan di cakrawala");
  return fountain(scene, colliders);
}
