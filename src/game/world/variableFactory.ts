import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StaticBatch } from "./batch";

const iron = "#485367",
  ink = "#202738",
  orange = "#ff891f",
  brass = "#ffb340";
export const beamColor = "!#ff922d";

// Gabungkan semua warna matte dalam satu mesh. Koordinat relatif ke sumbu mesin.
function parts() {
  const shapes: THREE.BufferGeometry[] = [];
  function add(g: THREE.BufferGeometry, tint: string, x: number, y: number, z: number) {
    const color = new THREE.Color(tint).multiplyScalar(2.15);
    const rgb = new Float32Array(g.getAttribute("position").count * 3);
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    shapes.push(g.translate(x, y, z));
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, c: string) {
    add(new THREE.BoxGeometry(w, h, d), c, x, y, z);
  }
  function finish() {
    const geometry = mergeGeometries(shapes);
    shapes.forEach((g) => g.dispose());
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
  return { add, box, finish };
}

function variable(letter: "x" | "y") {
  const { box, add, finish } = parts();
  box(0, 0.34, 0, 0.68, 0.68, 0.68, letter === "x" ? "#ff493f" : "#267eff");
  // Huruf pada muka dan tutup tetap terbaca dari kamera yang menunduk.
  for (const top of [false, true]) {
    const stroke = (x: number, y: number, length: number, angle: number) => {
      const g = new THREE.BoxGeometry(0.085, length, 0.012).rotateZ(angle);
      if (top) g.rotateX(-Math.PI / 2);
      add(g, "#ffffff", x, top ? 0.684 : 0.34 + y, top ? -y : 0.344);
    };
    if (letter === "x") {
      stroke(0, 0, 0.49, 0.72);
      stroke(0, 0, 0.49, -0.72);
    } else {
      stroke(-0.08, 0.09, 0.25, 0.64);
      stroke(0.04, 0, 0.51, -0.49);
      stroke(-0.12, -0.2, 0.13, Math.PI / 2);
    }
  }
  const mesh = finish();
  mesh.name = "variable-" + letter;
  return mesh;
}

export function dressFactory(scene: THREE.Scene, b: StaticBatch, x: number, light: string) {
  const { add, box, finish } = parts();
  // Ubin berada di bawah marka, garis sian dan proyeksi orb.
  for (let i = -3; i <= 3; i++)
    for (let j = -4; j <= 4; j++) {
      box(
        i * 1.56,
        0.048,
        -4 + j * 1.66,
        1.54,
        0.016,
        1.64,
        ["#e0d3c8", "#d9c9c0", "#e4d7ce"][(i * i + j * j) % 3]!,
      );
    }
  for (const s of [-1, 1]) {
    const side = 4 * s;
    box(side - 0.18, 0.06, -7.14, 2.05, 0.006, 1.98, "#998f91");
    box(side, 0.29, -7, 1.6, 0.55, 1.6, iron);
    box(side, 6, -7, 1.55, 1.32, 1.6, iron);
    box(side, 5.43, -7, 1.58, 0.13, 1.62, ink);
    box(side, 3, -6.33, 0.84, 4.9, 0.06, iron);
    box(3 * s, 0.065, -2, 0.32, 0.014, 11, iron);
    // Bordur keselamatan di kedua sisi jalur.
    for (let i = 0; i < 9; i++) box(s * 3.32, 0.065, 2.8 - i * 0.93, 0.29, 0.016, 0.5, brass);
    box(s * 2.27, 1.49, -4.98, 0.43, 2.94, 0.14, iron);
    box(s * 2.27, 1.64, -4.88, 0.43, 0.29, 0.09, orange);
    box(s * 1.14, 3.17, -6, 0.34, 0.34, 0.5, iron);
    box(s * 1.14, 3.53, -6, 0.22, 0.47, 0.22, orange);
    box(s * 1.14, 3.81, -6, 0.29, 0.29, 0.29, iron);
  }
  box(0, 3.81, -6, 2.25, 0.22, 0.22, orange);
  box(0, 5.53, -7, 6.4, 0.15, 1.56, ink);
  box(0, 6, -6.21, 0.83, 0.83, 0.13, brass);
  box(0, 3, -6, 5.08, 0.16, 2.06, iron);
  box(0, 2.22, -4.98, 4.12, 1.33, 0.14, iron);
  for (const j of [-1, 0, 1]) {
    box(j * 1.32, 2.24, -4.87, 1.04, 1.04, 0.12, ink);
    b.box(0.78, 0.78, 0.08, light, x + j * 1.32, 2.24, -4.78);
    b.box(0.6, 0.6, 0.05, "!#78ffcf", x + j * 1.32, 2.24, -4.72);
  }
  // Bukaan konveyor, ventilasi kiri dan terminal rata di kanan.
  box(0, 0.8, -4.94, 2.83, 1.5, 0.14, orange);
  box(0, 0.73, -4.85, 2.54, 1.34, 0.07, "#101622");
  b.box(1.58, 0.09, 0.04, "!#fff4bb", x, 1.25, -4.79);
  for (let j = 0; j < 5; j++) box(-1.85, 0.39 + j * 0.16, -4.87, 0.66, 0.075, 0.08, iron);
  box(1.86, 0.78, -4.86, 0.84, 0.64, 0.12, "#8191a6");
  box(1.86, 0.78, -4.78, 0.71, 0.51, 0.07, ink);
  for (let j = 0; j < 3; j++)
    b.box(0.1, 0.12 + 0.09 * j, 0.04, light, x + 1.68 + j * 0.18, 0.7 + 0.045 * j, -4.73);

  box(0, 0.077, -3.06, 3.58, 0.036, 3.99, "#998f91");
  box(0, 0.126, -3.06, 3.14, 0.09, 3.82, ink);
  for (let i = 0; i < 6; i++) {
    const z = -4 + i * 0.55;
    box(0, 0.163, z, 3, 0.094, 0.46, i % 2 ? "#adb7c7" : "#919fb4");
    for (const s of [-1, 1]) {
      add(
        new THREE.CylinderGeometry(0.15, 0.15, 0.23, 8).rotateZ(Math.PI / 2),
        orange,
        s * 1.52,
        0.22,
        z,
      );
      add(
        new THREE.CylinderGeometry(0.072, 0.072, 0.25, 8).rotateZ(Math.PI / 2),
        ink,
        s * 1.52,
        0.22,
        z,
      );
    }
  }
  for (const s of [-1, 1]) box(s * 1.39, 0.2, -2.97, 0.15, 0.29, 3.93, iron);
  const shell = finish();
  shell.position.x = x;
  scene.add(shell);
  const cubes = [variable("x"), variable("y")] as const;
  cubes[0].position.set(x - 0.65, 0.21, -3.45);
  cubes[1].position.set(x + 0.65, 0.21, -2.35);
  scene.add(...cubes);
  // Bilah lama dapat dilintasi. Turunkan blok menjadi relief saat diinjak.
  return (px: number, pz: number) => {
    for (const cube of cubes) {
      const distance = Math.hypot(px - cube.position.x, pz - cube.position.z);
      cube.scale.y = THREE.MathUtils.smoothstep(distance, 0.94, 1.44) * 0.96 + 0.04;
    }
  };
}
