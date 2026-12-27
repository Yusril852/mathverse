import * as T from "three";
import { kit, type Kit } from "../forge/kit";
import type { Collider } from "../../engine/collision";
import { gates, type Gate } from "./plan";
import { block, gold, lamp, night, sign, stone, stoneDark } from "./props";

function emblem(
  k: Kit,
  kind: Gate["id"],
  x: number,
  y: number,
  z: number,
  size: number,
  color: string,
) {
  if (kind === "gate-geometri") {
    k.beam(x - size / 2, y - size * 0.35, x, y + size * 0.43, z, 0.13 * size, color);
    k.beam(x + size / 2, y - size * 0.35, x, y + size * 0.43, z, 0.13 * size, color);
    k.beam(x - size / 2, y - size * 0.35, x + size / 2, y - size * 0.35, z, 0.13 * size, color);
  } else if (kind === "gate-aljabar") {
    for (const s of [-1, 1])
      k.box(x, y, z, size * 1.13, size * 0.15, 0.16, color, (s * Math.PI) / 4);
  } else {
    for (let n = 0; n < 3; n++) {
      const h = size * (0.38 + n * 0.31);
      k.box(x + (n - 1) * size * 0.32, y - size * 0.46 + h / 2, z, size * 0.23, h, 0.16, color);
    }
  }
}

function forge(k: Kit) {
  const steel = "#485766",
    copper = "#d88a4b",
    mint = "#4df8ac";
  k.box(0, 5.45, -4, 13.7, 10.9, 5.1, night);
  k.box(0, 7.6, -2.85, 12, 2.15, 3.8, steel);
  for (let i = 0; i < 4; i++) {
    const w = 15 - i * 2.3;
    k.box(0, 10.9 + i * 0.66, -4, w, 0.76, 5.5 - i * 0.4, i % 2 ? steel : night);
    k.box(0, 10.56 + i * 0.66, -1.22 - i * 0.19, w, 0.15, 0.15, copper);
  }
  for (const s of [-1, 1]) {
    k.box(s * 6.1, 4.2, -2.22, 2.1, 8.4, 3.2, steel);
    for (let i = 1; i <= 3; i++)
      k.box(s * 5.7, 2.05 * i, -0.59, 1.08, 1.1, 0.15, i % 2 ? gold : mint);
    for (let j = 0; j < 2; j++) {
      const x = s * (4.9 + j * 2.4);
      const height = 12.4 + j * 1.8;
      k.part(new T.CylinderGeometry(0.55, 0.72, height, 8), copper, x, height / 2, -4.1);
      for (const h of [2.4, 8, height - 0.42])
        k.part(new T.CylinderGeometry(0.84, 0.84, 0.18, 8), "#7d473c", x, h, -4.1);
      k.part(new T.CylinderGeometry(0.87, 0.69, 0.66, 8), night, x, height, -4.1);
    }
  }
  k.box(0, 7.85, -0.92, 10.75, 0.43, 0.38, copper);
  k.box(0, 9.45, -0.99, 3.1, 2.62, 0.48, steel);
  emblem(k, "gate-aljabar", 0, 9.46, -0.69, 1.85, mint);
  for (const s of [-1, 1]) {
    k.box(s * 4, 9.17, -0.75, 2.1, 0.9, 0.3, night);
    for (let i = -1; i <= 1; i++) k.box(s * 4 + i * 0.54, 9.17, -0.52, 0.35, 0.51, 0.23, "#ffe39a");
  }
}

function prism(k: Kit) {
  for (const s of [-1, 1]) {
    const x = s * 4.7,
      ratio = s < 0 ? 1.15 : 1;
    for (let i = 0; i < 7; i++) {
      const y = (i + 1.0) * 1.32 * ratio;
      const w = 3.18 - i * 0.26;
      k.box(x, y, -2.26, w, 1.34 * ratio, 3.45 - i * 0.16, i % 3 === 0 ? stoneDark : stone);
      k.box(x, y, -0.53 - i * 0.08, 0.45, 0.91 * ratio, 0.2, i % 2 ? "#bd7af0" : "#8c4fb6");
      k.box(x, y - 0.63 * ratio, -0.51 - i * 0.08, w + 0.16, 0.17, 3.6 - i * 0.16, stone);
    }
    k.part(
      new T.CylinderGeometry(0, 1.68, 2.25, 4).rotateY(Math.PI / 4),
      "#ba72ee",
      x,
      10.46 * ratio,
      -2.28,
    );
  }
  for (let i = 0; i < 8; i++) {
    const x = 4.03 - i * 0.49,
      y = 5.15 + i * 0.47;
    for (const s of [-1, 1]) k.box(s * x, y, -0.95, 1.05, 0.74, 1.8, i % 2 ? stone : stoneDark);
  }
  k.box(0, 8.58, -1, 1.52, 0.56, 2, stone);
  emblem(k, "gate-geometri", 0, 7.55, 0.08, 1.36, "#d595fb");
  for (const s of [-1, 1]) {
    k.box(s * 3.48, 3.45, 0.2, 0.19, 5.88, 0.7, "#9a61cd");
    k.box(s * 3.48, 3.45, 0.56, 0.16, 5.88, 0.11, gold);
  }
}

function coast(k: Kit) {
  const navy = "#24649d",
    glass = "#399ece";
  k.box(0, 3.58, -3.87, 12.9, 7.16, 6.25, stone);
  k.box(0, 7.42, -3.9, 13.9, 0.65, 6.8, stoneDark);
  k.box(0, 7.86, -3.9, 12.9, 0.3, 6.4, stone);
  k.part(new T.SphereGeometry(3.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), navy, 1.4, 8.62, -3.33);
  k.part(new T.CylinderGeometry(3.22, 3.22, 0.74, 14), stone, 1.4, 8.23, -3.33);
  k.part(new T.CylinderGeometry(0.49, 0.49, 3.3, 9).rotateZ(-0.69), gold, 2.51, 10.85, -3.18);
  k.part(new T.CylinderGeometry(0.65, 0.65, 0.46, 9).rotateZ(-0.69), navy, 3.44, 12.05, -3.18);
  for (const s of [-1, 1]) {
    k.box(s * 4.82, 3.62, -0.695, 2.29, 3.69, 0.25, navy);
    for (let i = -1; i <= 1; i++) k.box(s * 4.82 + i * 0.67, 3.65, -0.532, 0.61, 3.23, 0.09, glass);
    for (const x of [3.64, 6.07]) {
      k.box(s * x, 3.59, -0.52, 0.39, 6.84, 0.73, stone);
      k.box(s * x, 6.1, -0.52, 0.69, 0.31, 1.06, gold);
    }
  }
  emblem(k, "gate-statistika", -3.34, 8.94, -0.63, 2.43, "#4bd8f4");
}

function gateway(scene: T.Scene, colliders: Collider[], gate: Gate) {
  const [x, z] = gate.at;
  const group = new T.Group();
  group.position.set(x, 0, z);
  group.rotation.y = x === 0 ? 0 : -Math.sign(x) * 0.45;
  scene.add(group);
  const k = kit(),
    fx = kit();
  if (gate.id === "gate-aljabar") forge(k);
  if (gate.id === "gate-geometri") prism(k);
  if (gate.id === "gate-statistika") coast(k);

  const masonry = gate.id === "gate-aljabar" ? night : stone;
  for (const s of [-1, 1]) {
    k.box(s * 2.52, 2.94, 0.3, 1.03, 5.88, 1.14, masonry);
    k.box(s * 2.52, 0.25, 0.3, 1.64, 0.5, 1.71, stoneDark);
    k.box(s * 2.52, 2.92, 0.91, 0.19, 4.72, 0.13, gate.color);
    k.box(s * 2.22, 4.93, 0.36, 1.64, 0.75, 1.32, masonry);
    k.box(s * 1.79, 5.64, 0.39, 1.7, 0.75, 1.32, masonry);
    k.box(s * 2.64, 4.84, 1.03, 0.52, 0.22, 0.18, gold);
  }
  k.box(0, 6.16, 0.35, 3.15, 0.75, 1.3, masonry);
  k.box(0, 6.52, 0.43, 3.58, 0.15, 1.33, gold);
  k.box(0, 4.96, -0.21, 4.12, 1.83, 0.25, gate.color);
  k.box(0, 2.31, -0.21, 4.12, 4.62, 0.25, gate.color);
  for (let i = 0; i < 8; i++) {
    const w = 1.2 + (i % 4) * 0.34;
    const xx = (i % 2 ? 1 : -1) * 0.66;
    fx.box(xx, 0.56 + i * 0.62, -0.04, w, 0.135, 0.08, i % 2 ? "#fff7cd" : gate.color);
  }
  const waves = fx.finish(group, "Lapis energi " + gate.name);
  k.finish(group, "Gerbang " + gate.name);
  sign(group, gate.name.toUpperCase(), 0, 6.18, 1.062, 3.3, gate.color);
  // Satu batas fisik di balik bidang energi. Pemain memakai titik aksi di depannya.
  if (gate.id === "gate-aljabar") {
    block(colliders, x, z - 3.8, 14.4, 4.2, 13);
  } else {
    // Sayap luar menghadap promenade; sudut dalam tetap lapang untuk Kristal Angka.
    block(colliders, x, z - 2.1, 7.18, 3.8, 10);
    block(colliders, x + Math.sign(x) * 4.8, z - 2.85, 3.2, 4.28, 10);
    block(colliders, x, z - 5.6, 10.4, 2.8, 10);
  }
  for (const s of [-1, 1]) {
    const pivot = new T.Vector3(s * 2.52, 0, 0.31);
    group.updateMatrixWorld();
    group.localToWorld(pivot);
    block(colliders, pivot.x, pivot.z, 1.1, 1.15, 6.18);
  }
  return waves;
}

export function districts(scene: T.Scene, colliders: Collider[]) {
  const waves = gates.map((g) => gateway(scene, colliders, g));
  const k = kit();
  // Jalur demonstrasi conveyor berada di ceruk utara di luar trotoar.
  k.box(6.9, 0.72, -20, 4.65, 0.42, 1.78, night);
  for (let j = 0; j < 11; j++) k.box(4.96 + j * 0.38, 0.98, -20, 0.29, 0.15, 1.55, "#91a5a5");
  for (const s of [-1, 1]) k.box(6.9, 1.12, -20 + s * 0.78, 4.7, 0.21, 0.17, gold);
  block(colliders, 6.9, -20, 4.7, 1.8, 1.15);
  const crates = [0, 1, 2].map((i) => {
    const c = kit();
    c.box(0, 0, 0, 0.65, 0.65, 0.67, i === 1 ? "#489f7d" : "#64bd84");
    c.box(0, 0.035, 0.35, 0.5, 0.15, 0.06, "#a9ffd4", Math.PI / 4);
    c.box(0, 0.035, 0.35, 0.5, 0.15, 0.06, "#a9ffd4", -Math.PI / 4);
    return c.finish(scene, "Peti variabel", 5 + i * 1.4, 1.39, -20);
  });
  for (const s of [-1, 1]) {
    lamp(k, s * 10, -13);
    lamp(k, s * 23, -10);
    lamp(k, s * 4.65, -16);
  }
  k.finish(scene, "Aset distrik Nexus");
  return (t: number) => {
    waves.forEach((w, i) => {
      w.position.y = 0.12 * Math.sin(t * 1.5 + i);
    });
    crates.forEach((c, i) => {
      c.position.x = 4.98 + ((i * 1.4 + t * 0.66) % 3.98);
    });
  };
}
