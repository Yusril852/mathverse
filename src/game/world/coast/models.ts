import * as T from "three";
import { kit, type Kit } from "../forge/kit";
export const white = "#fffbef",
  navy = "#143456",
  sea = "#009cca",
  blue = "#0872d4",
  gold = "#ffba24",
  coral = "#ff5161",
  lime = "#7ed53e",
  glass = "#44edff",
  wood = "#be7950",
  sand = "#ffe1a2";
export function palm(k: Kit, x: number, y: number, z: number, h = 4) {
  const u = h / 4;
  for (let i = 0; i < 5; i++)
    k.box(
      x + 0.1 * i * u,
      y + ((i + 0.5) * h) / 5,
      z,
      0.52 * u,
      0.83 * u,
      0.52 * u,
      i % 2 ? wood : "#965238",
    );
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    for (let j = 0; j < 2; j++) {
      const l = (0.7 + j * 1.1) * u;
      k.box(
        x + 0.4 * u + l * Math.cos(a),
        y + h + (0.28 - j * 0.22) * u,
        z + l * Math.sin(a),
        1.51 * u,
        0.41 * u,
        0.7 * u,
        i % 2 ? "#24b067" : lime,
        j ? -0.5 : 0.28,
        -a,
      );
    }
  }
  k.box(x + 0.38 * u, y + h + 0.68 * u, z, 0.73 * u, 0.67 * u, 0.76 * u, lime);
}
export function lamp(k: Kit, x: number, y: number, z: number) {
  k.box(x, y + 0.86, z, 0.37, 1.72, 0.37, navy);
  k.box(x, y + 0.32, z, 0.62, 0.64, 0.62, white);
  for (const h of [1.63, 2.29]) k.box(x, y + h, z, 0.73, 0.14, 0.73, gold);
  k.box(x, y + 1.95, z, 0.56, 0.63, 0.56, "#fffaa4");
}
export function mast(k: Kit, x: number, y: number, z: number) {
  k.box(x, y + 2.53, z, 0.15, 5.1, 0.15, white);
  k.box(x + 0.74, y + 4.93, z, 1.75, 0.16, 0.23, gold);
  k.box(x + 0.85, y + 3.69, z, 1.44, 2.37, 0.16, blue);
  k.box(x + 0.85, y + 2.51, z, 1.46, 0.15, 0.18, gold);
  for (let i = 0; i < 3; i++)
    k.box(x + 0.45 + i * 0.4, y + 3.45 + i * 0.19, z + 0.1, 0.24, 0.5 + i * 0.38, 0.09, white);
}
export function boat(k: Kit, x: number, z: number) {
  for (let j = 0; j < 3; j++)
    k.box(x, -1.1 + 0.37 * j, z, 7 + j * 0.85, 0.4, 2.3 + j * 0.31, [navy, coral, white][j]!);
  k.box(x - 0.5, 0.3, z, 4, 1.3, 2.42, white);
  k.box(x - 0.5, 1.3, z, 3.6, 1.1, 2.1, blue);
  for (let i = -1; i <= 1; i++) k.box(x - 0.5 + i * 1.15, 1.28, z + 1.06, 0.97, 0.72, 0.08, glass);
  k.box(x - 0.5, 1.9, z, 4.34, 0.25, 2.68, white);
  k.box(x - 1.3, 2.81, z, 0.12, 1.92, 0.12, navy);
  k.box(x - 1, 3.47, z, 0.74, 0.51, 0.13, coral);
  for (const s of [-1, 1]) k.ring(x + s * 2.9, -0.31, z + 1.52, 0.49, 0.17, navy, 12);
  k.ring(x - 0.55, 0.4, z + 1.23, 0.48, 0.16, coral, 12);
}
export function beacon(k: Kit, x: number, y: number, z: number) {
  for (let i = 0; i < 6; i++) {
    const w = 4.45 - i * 0.34;
    k.box(x, y + i * 1.78 + 0.89, z, w, 1.8, w, i % 2 ? white : coral);
    k.box(x, y + i * 1.78 + 0.92, z + w / 2, 0.65, 1, 0.16, navy);
  }
  k.box(x, y + 10.76, z, 4.61, 0.47, 4.61, navy);
  k.box(x, y + 12, z, 2.47, 2.24, 2.47, "#fff783");
  for (const a of [-1, 1])
    for (const b of [-1, 1]) k.box(x + a * 1.36, y + 12, z + b * 1.36, 0.21, 2.23, 0.21, navy);
  for (let i = 0; i < 3; i++)
    k.box(x, y + 13.17 + i * 0.46, z, 3.95 - i * 1.19, 0.48, 3.95 - i * 1.19, coral);
  k.box(x, y + 14.93, z, 0.28, 1.4, 0.28, gold);
}
export function lab(k: Kit, x: number, y: number, z: number, c: string, wide = 9) {
  k.box(x, y + 2.23, z, wide, 4.46, 5, white);
  k.box(x, y + 2.85, z, wide + 0.1, 1.73, 5.1, navy);
  for (let j = -3; j <= 3; j++)
    k.box(x + (j * wide) / 7, y + 2.85, z + 2.55, wide / 7 - 0.14, 1.45, 0.1, sea);
  k.box(x, y + 4.39, z, wide + 0.65, 0.42, 5.7, c);
  k.box(x, y + 4.76, z, wide + 0.94, 0.34, 6, white);
  for (let i = -2; i <= 2; i++)
    k.box(x + (i * wide) / 5, y + 5.14, z, wide / 5 - 0.12, 0.53, 4.7, blue);
  k.box(x, y + 1.41, z + 2.64, 2.52, 2.82, 0.31, white);
  k.box(x, y + 1.29, z + 2.82, 2.15, 2.58, 0.11, navy);
  for (const s of [-1, 1]) k.box(x + s * 0.51, y + 1.18, z + 2.89, 0.91, 2.33, 0.12, gold);
}
export function bars(k: Kit, x: number, y: number, z: number, unit = 1) {
  for (const [i, h] of [2, 3, 5].entries()) {
    const a = x + (i - 1) * 1.84 * unit;
    k.box(a, y + (h * unit) / 2, z, 1.6 * unit, h * unit, 1.6 * unit, [gold, lime, blue][i]!);
    for (let j = 1; j < h; j++)
      k.box(a, y + j * unit, z + 0.81 * unit, 1.6 * unit, 0.045, 0.04, white);
  }
}
export function landmark(k: Kit, i: number, x: number, y: number, z: number) {
  if (i === 0) {
    lab(k, x, y, z, sea, 12);
    for (let n = -1; n <= 1; n++) {
      k.box(x + n * 1.45, y + 6.38, z, 1.21, 2.23, 1.21, [gold, lime, glass][n + 1]!);
      k.box(x + n * 1.45, y + 7.64, z, 1.26, 0.32, 1.24, white);
    }
  } else if (i === 1) {
    k.box(x, y + 0.35, z, 11, 0.7, 4, white);
    bars(k, x, y + 0.7, z, 1.55);
    for (let j = 0; j <= 5; j++) k.box(x - 4.75, y + 0.72 + 1.55 * j, z, 0.8, 0.12, 0.41, navy);
    k.box(x - 5.14, y + 4.6, z, 0.17, 8.25, 0.38, navy);
  } else if (i === 2) {
    k.part(new T.CylinderGeometry(5.75, 5.75, 4, 24), white, x, y + 2, z);
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8;
      k.box(
        x + 5.7 * Math.sin(a),
        y + 2,
        z + 5.7 * Math.cos(a),
        1.83,
        3,
        0.17,
        n === 0 ? gold : sea,
        0,
        a,
      );
    }
    let angle = 0;
    for (const [j, h] of [2, 3, 5].entries()) {
      const arc = (h * Math.PI) / 5;
      k.part(
        new T.CylinderGeometry(6.3, 6.3, 1.42, 10, 1, false, angle, arc),
        [gold, lime, blue][j]!,
        x,
        y + 4.72,
        z,
      );
      angle += arc;
    }
  } else {
    lab(k, x, y, z, gold, 12);
    k.part(new T.SphereGeometry(4.2, 16, 7, 0, 2 * Math.PI, 0, Math.PI / 2), blue, x, y + 5.36, z);
    k.box(x, y + 7.4, z + 2.84, 1.61, 4.45, 3, navy);
    for (let n = 0; n < 3; n++)
      k.box(
        x + 1.7 + n * 1.5,
        y + 9 + n * 0.74,
        z,
        2.04,
        1.2 + n * 0.32,
        1.4 + n * 0.33,
        n === 1 ? navy : white,
        0.46,
      );
    k.disc(x - 4, y + 7, z, 1.85, 0.43, white);
    k.disc(x - 4, y + 7, z + 0.24, 1.46, 0.14, sea);
    k.box(x - 4, y + 7, z + 0.7, 0.2, 0.2, 1.53, gold);
  }
}
export function person(
  scene: T.Object3D,
  name: string,
  index: number,
  x: number,
  y: number,
  z: number,
) {
  const k = kit(),
    c = [white, blue, "#763aac", navy, sea, coral][index]!,
    skin = ["#bf724b", "#995337", "#f9bd86", "#ba6848", "#eca165", "#a86144"][index]!,
    hair = index === 2 ? "#7a3024" : "#352433";
  for (const s of [-1, 1]) {
    k.box(s * 0.25, 0.52, 0, 0.4, 0.94, 0.48, navy);
    k.box(s * 0.25, 0.13, 0.09, 0.44, 0.26, 0.74, white);
    k.box(s * 0.61, 1.38, 0, 0.31, 0.71, 0.48, c, s * (index === 1 ? 0.42 : 0.12));
    k.box(s * 0.61, 1.01, 0.12, 0.31, 0.32, 0.41, skin);
  }
  // Layered cuffs, articulated joints, and distinctive accessories.
  for (const side of [-1, 1]) {
    k.disc(side * 0.61, 1.52, 0.26, 0.19, 0.08, gold, 8);
    k.box(side * 0.61, 1.12, 0.12, 0.36, 0.12, 0.45, white);
    k.box(side * 0.25, 0.57, 0.25, 0.29, 0.15, 0.08, index % 2 ? gold : sea);
  }
  k.box(0, 1.35, -0.4, 0.7, 0.82, 0.26, index % 2 ? navy : gold);
  k.box(0, 0.94, 0.02, 1.01, 0.14, 0.68, navy);
  k.box(0, 0.94, 0.38, 0.22, 0.18, 0.09, gold);
  k.box(0, 1.35, 0, 0.96, 0.99, 0.6, c);
  k.box(0, 1.4, 0.32, 0.14, 0.82, 0.06, index === 0 ? blue : gold);
  k.box(0.28, 1.54, 0.35, 0.24, 0.17, 0.08, index === 0 ? gold : white);
  k.box(0, 2.28, 0, 1.04, 1.02, 0.92, skin);
  k.box(0, 2.77, 0, 1.12, 0.31, 1, hair);
  k.box(0, 2.41, -0.39, 1.1, 0.81, 0.33, hair);
  for (const s of [-1, 1]) {
    if (index === 1 || index === 3) k.box(0.25 * s, 2.31, 0.47, 0.43, 0.31, 0.08, navy);
    const goggles = index === 1 || index === 3;
    const front = goggles ? 0.531 : 0.47;
    k.box(0.22 * s, 2.31, front, 0.183, 0.171, 0.037, goggles ? glass : white);
    k.box(0.21 * s, 2.31, front + 0.024, 0.084, 0.135, 0.023, navy);
    k.box(0.22 * s, 2.47, 0.468, 0.2, 0.038, 0.02, hair, s * 0.12);
    k.box(s * 0.535, 2.24, -0.012, 0.102, 0.185, 0.18, skin);
    k.box(s * 0.25, 0.057, 0.09, 0.449, 0.046, 0.745, navy);
  }
  k.box(0, 2.04, 0.47, 0.18, 0.036, 0.027, hair);
  k.box(0, 2.19, 0.459, 0.117, 0.14, 0.092, skin);
  k.box(0, 2.91, -0.09, 0.78, 0.09, 0.79, hair);
  k.box(0, 1.47, -0.546, 0.54, 0.042, 0.022, white);
  k.box(0, 1.31, -0.554, 0.42, 0.176, 0.033, index % 2 ? blue : coral);
  if (index === 0 || index === 4) {
    k.box(0, 2.91, 0, 1.61, 0.15, 1.46, gold);
    k.box(0, 3.08, 0, 1.12, 0.26, 1.03, white);
  }
  if (index === 1) {
    k.box(0, 2.91, 0.22, 1.19, 0.22, 1.47, blue);
    k.box(0, 3.08, 0, 1.1, 0.2, 1.1, blue);
  }
  if (index === 2) for (const s of [-1, 1]) k.box(s * 0.56, 2.19, -0.15, 0.26, 1.31, 0.76, hair);
  if (index === 3) k.box(0, 3, -0.28, 0.64, 0.62, 0.64, hair);
  if (index === 5) {
    k.box(0, 2.3, -0.44, 1.15, 1.22, 0.35, hair);
    k.box(0.46, 2.78, -0.34, 0.42, 0.42, 0.42, coral);
  }
  if (index === 2 || index === 3) {
    k.box(0, 1.1, 0.01, 1.13, 0.48, 0.68, c);
    k.box(0, 0.88, 0.37, 1.13, 0.08, 0.06, gold);
  }
  const root = k.finish(scene, name, x - 90, y, z - 90);
  const tool = kit();
  if (index === 0) {
    tool.box(0, 0.3, 0, 0.34, 0.74, 0.34, glass);
    tool.box(0, 0.72, 0, 0.39, 0.14, 0.39, gold);
  } else if (index === 2) {
    tool.box(0, 0.49, 0, 0.11, 1.55, 0.11, gold);
    tool.ring(0, 1.48, 0, 0.39, 0.1, gold);
  } else if (index === 3) {
    tool.box(0, 0.49, 0, 0.29, 1.15, 0.33, navy);
    tool.box(0, 1.22, 0, 0.08, 0.42, 0.08, navy);
    tool.box(0, 0.65, 0.18, 0.2, 0.25, 0.06, glass);
  } else {
    tool.box(-0.26, 0.33, 0, 0.91, 0.74, 0.15, navy);
    tool.box(-0.26, 0.33, 0.09, 0.79, 0.61, 0.06, glass);
  }
  const hand = tool.finish(root, "alat-" + name, 0.63, 1, 0.49);
  return (t: number, px: number, pz: number) => {
    const dx = px - root.position.x,
      dz = pz - root.position.z;
    root.visible = dx * dx + dz * dz < 45 * 45;
    if (!root.visible) return;
    const target = Math.atan2(dx, dz);
    const delta = target - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (t ? 0.17 : 1);
    const wave = Math.sin(t * (1.4 + index * 0.31));
    hand.position.y = 1 + wave * (index === 0 ? 0.26 : 0.08);
    hand.rotation.z = index === 2 ? wave * 0.64 : index === 3 ? 0.35 + wave * 0.21 : 0.08 * wave;
    root.rotation.z = wave * (index === 1 ? 0.055 : 0.018);
  };
}
