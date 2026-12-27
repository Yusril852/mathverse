import * as T from "three";
import { kit, type Kit, ink, iron, steel, copper, gold, amber, ivory, mint, dark } from "./kit";

function planters(k: Kit) {
  const { box } = k;
  for (const [x, z] of [
    [-18, 5],
    [-18, 10],
    [-7, -6],
  ] as const) {
    box(x, 0.38, z, 2.6, 0.76, 2.5, steel);
    box(x, 0.73, z, 2.7, 0.15, 2.6, ivory);
    box(x, 1, z, 2.46, 0.53, 2.4, "#75ac26");
    box(x, 2, z, 0.43, 2, 0.43, "#865033");
    box(x, x === -7 ? 2.55 : 3.53, z, 2.9, 1.8, 2.4, "#609735");
    box(x - 0.48, x === -7 ? 3.32 : 4.47, z, 2.2, 1.52, 2.2, "#8bc735");
    for (let i = 0; i < 4; i++) {
      box(x - 0.85 + i * 0.52, 1.39, z + 0.83, 0.1, 0.44, 0.1, "#4e901f");
      box(x - 0.85 + i * 0.52, 1.64, z + 0.83, 0.24, 0.22, 0.24, i % 2 ? "#ff8e95" : "#ffdd41");
    }
  }
}

export function workshop(k: Kit) {
  const { box, disc, beam } = k;
  planters(k);
  // Bengkel terbuka dengan lantai atas berkaca.
  box(-14, 3.5, -7, 10, 7, 1.4, "#694945");
  box(-18.96, 3, -3.52, 0.26, 6, 6.9, iron);
  box(-14, 5.95, -3.86, 10.85, 0.46, 8.3, ink);
  box(-14, 6.2, -3.9, 10.78, 0.32, 8.4, amber);
  box(-14, 6.5, -3.9, 10.9, 0.26, 8.44, iron);
  box(-14, 7.89, -4.7, 10.12, 2.68, 6.66, "#ab6142");
  box(-14, 9.3, -4.7, 10.54, 0.25, 7, ink);
  for (let i = 0; i < 5; i++) {
    const x = -18 + i * 2;
    box(x, 7.82, -1.34, 1.62, 1.85, 0.19, ink);
    box(x, 7.82, -1.22, 1.41, 1.61, 0.11, "#81bbc9");
    box(x, 7.82, -1.12, 0.105, 1.69, 0.09, iron);
    box(x, 7.99, -1.12, 1.47, 0.1, 0.08, iron);
    box(x, 6.91, -1.15, 1.8, 0.14, 0.35, ivory);
  }
  for (const x of [-18.9, -9.23]) {
    box(x, 3, -0.36, 0.49, 6.1, 0.56, iron);
    box(x, 0.47, -0.36, 0.78, 0.94, 0.83, ink);
    box(x, 6.04, -0.36, 0.62, 1.13, 1.5, ink);
    box(x, 2, -0.055, 0.47, 0.84, 0.055, amber);
    for (let j = 0; j < 3; j++) box(x, 1.76 + j * 0.25, -0.01, 0.42, 0.115, 0.06, ink, 0.53);
    for (const y of [0.77, 3.98, 5.46]) disc(x, y, -0.043, 0.083, 0.12, steel, 6);
  }
  for (const x of [-17, -14, -11]) {
    box(x, 5.53, -3, 0.24, 0.39, 6.2, iron);
    box(x, 5.19, -2, 0.08, 0.7, 0.08, ink);
    box(x, 4.8, -2, 1.35, 0.15, 0.67, copper);
    box(x, 4.62, -2, 1.2, 0.23, 0.56, "#976834");
  }
  // Roda penggerak dan panel peralatan.
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    box(-11.4 + Math.sin(a) * 0.78, 3.65 + Math.cos(a) * 0.78, -4.3, 0.24, 0.35, 0.24, gold, -a);
  }
  k.ring(-11.4, 3.65, -4.15, 0.78, 0.21, gold);
  disc(-11.4, 3.65, -4.3, 0.28, 0.39, steel);
  for (let i = 0; i < 3; i++) box(-11.4, 3.65, -4.31, 0.12, 1.3, 0.17, amber, (i * Math.PI) / 3);
  // Pipa suplai vertikal, sambungan dan panel inspeksi.
  for (let i = 0; i < 2; i++) {
    const x = -18.52 + 0.34 * i;
    box(x, 3.11, -2.15, 0.23, 5.3, 0.22, copper);
    for (let j = 1; j < 5; j++) box(x, j + 0.19, -2.15, 0.32, 0.12, 0.34, gold);
  }
  for (let i = 0; i < 5; i++) {
    const x = -18 + i * 2;
    box(x, 6.64, -1.2, 1.94, 0.135, 0.4, copper);
    box(x, 7.16, -1.08, 1.34, 0.045, 0.08, "#abe2e5");
    box(x, 5.71, 0.33, 1.92, 0.07, 0.084, steel);
  }
  // Area rak, mesin dan rakitan suplai.
  box(-13, 1.5, -6, 5, 3, 2, iron);
  for (let j = 0; j < 3; j++) {
    const x = -14.65 + 1.65 * j;
    box(x, 2, -4.94, 1.34, 1.38, 0.14, dark);
    box(x, 2, -4.84, 1.04, 1.1, 0.12, "#258f83");
    for (let i = 0; i < 3; i++) box(x, 1.75 + i * 0.26, -4.75, 0.78, 0.08, 0.09, mint);
    box(x, 3.72, -5.7, 0.29, 1.56, 0.29, copper);
    box(x, 3.37, -5.7, 0.45, 0.18, 0.45, gold);
  }
  box(-13, 4.45, -5.7, 6, 0.33, 0.34, copper);
  for (const x of [-18, -15.84]) box(x, 2.25, -4.6, 0.18, 4.5, 0.85, iron);
  for (let j = 0; j < 4; j++) {
    box(-16.9, 0.54 + j * 1.1, -4.6, 2.36, 0.12, 1, steel);
    for (const x of [-17.4, -16.45]) {
      box(x, 0.96 + j * 1.1, -4.6, 0.83, 0.75, 0.86, j % 2 ? copper : amber);
      box(x, 0.96 + j * 1.1, -4.16, 0.14, 0.75, 0.05, gold);
    }
  }
  // Rangka konveyor dan rol baja.
  box(-15.75, 0.46, -1.8, 4.75, 0.83, 1.46, ink);
  box(-15.75, 0.9, -1.8, 4.79, 0.095, 1.5, steel);
  box(-15.75, 0.17, -1.045, 4.72, 0.22, 0.06, gold);
  for (let j = 0; j < 11; j++) {
    const x = -17.85 + j * 0.42;
    box(x, 0.17, -1, 0.14, 0.29, 0.04, ink, -0.65);
    disc(x, 0.57, -1.018, 0.18, 0.11, steel, 8);
    disc(x, 0.57, -0.95, 0.068, 0.059, ivory, 6);
  }
  for (const x of [-18.05, -13.49]) {
    box(x, 0.55, -1, 0.26, 1.1, 0.24, iron);
    box(x, 0.78, -0.86, 0.18, 0.18, 0.09, mint);
  }
  box(-17.95, 2.22, -2.54, 0.39, 2.64, 0.42, amber);
  beam(-17.95, 3.48, -17.24, 4.09, -2.54, 0.38, amber);
  beam(-17.24, 4.09, -16.44, 3.52, -2.54, 0.38, amber);
  for (const [x, y] of [
    [-17.95, 3.48],
    [-17.24, 4.09],
    [-16.44, 3.52],
  ] as const) {
    disc(x, y, -2.51, 0.29, 0.55, ink);
    disc(x, y, -2.2, 0.16, 0.14, gold);
  }
  box(-16.44, 3.43, -2.12, 0.33, 0.28, 0.82, iron);
  // Gerbang inspeksi: peti masuk dari kanan ke bawah pemindai.
  for (const z of [-2.45, -1.16]) {
    box(-17.8, 1.49, z, 0.21, 1.25, 0.17, iron);
    box(-17.8, 1.52, z, 0.24, 0.16, 0.19, gold);
  }
  box(-17.8, 2.11, -1.8, 0.38, 0.21, 1.57, ink);
  box(-17.8, 1.98, -1.8, 0.21, 0.07, 1.21, mint);
  // Meja visual. Satu-satunya pemicu tetap milik Vara.
  box(-10.67, 0.55, -1.53, 1.86, 1.1, 1.04, iron);
  box(-10.67, 1.11, -1.53, 2, 0.17, 1.14, amber);
  box(-10.67, 1.55, -1.6, 1.66, 0.8, 0.17, ink);
  box(-10.67, 1.55, -1.49, 1.47, 0.62, 0.07, "#146477");
  for (let j = 0; j < 4; j++) box(-11.18 + j * 0.34, 1.55, -1.43, 0.27, 0.34, 0.05, "#51e6f6");
  box(-10.67, 0.37, -0.99, 1.55, 0.39, 0.09, ink);
  for (let j = 0; j < 8; j++) box(-11.3 + j * 0.18, 0.37, -0.93, 0.077, 0.26, 0.072, steel, 0.23);
  for (let j = 0; j < 5; j++) box(-11.27 + j * 0.3, 0.8, -0.97, 0.23, 0.18, 0.09, dark);
}

export function cargo(scene: T.Scene, letter: "x" | "y") {
  const k = kit();
  const red = letter === "x";
  k.box(0, 0, 0, 0.94, 0.94, 0.94, red ? "#ff4439" : "#2776ff");
  for (const top of [false, true]) {
    function stroke(x: number, y: number, length: number, angle: number) {
      const g = new T.BoxGeometry(0.118, length, 0.016).rotateZ(angle);
      if (top) g.rotateX(-Math.PI / 2);
      k.part(g, "#ffffff", x, top ? 0.476 : y, top ? -y : 0.476);
    }
    if (red) {
      stroke(0, 0, 0.64, 0.72);
      stroke(0, 0, 0.64, -0.72);
    } else {
      stroke(-0.117, 0.122, 0.36, 0.62);
      stroke(0.052, 0, 0.68, -0.5);
      stroke(-0.15, -0.266, 0.17, Math.PI / 2);
    }
  }
  return k.finish(scene, "variable-" + letter, red ? -16.44 : -14.95, 1.423, -1.8);
}
