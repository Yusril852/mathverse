import * as T from "three";
import { copper, dark, gold, ink, iron, ivory, kit, type Kit, mint, steel } from "./kit";
import type { Collider } from "../../engine/collision";

const violet = "#a477ff",
  cobalt = "#5843ab",
  aqua = "#47e5ff",
  enamel = "#e5f8ff";
const symbols = {
  "3": ["111", "001", "111", "001", "111"],
  "5": ["111", "100", "111", "001", "111"],
  "8": ["111", "101", "111", "101", "111"],
  "?": ["111", "001", "011", "000", "010"],
  x: ["000", "101", "010", "101", "000"],
  "+": ["000", "010", "111", "010", "000"],
  "=": ["000", "111", "000", "111", "000"],
};
function glyph(k: Kit, id: keyof typeof symbols, x: number, y: number, z: number, color: string) {
  const unit = 0.118;
  symbols[id].forEach((row, r) => {
    for (let c = 0; c < row.length; c++)
      if (row[c] === "1")
        k.box(x + (c - 1) * unit, y + (2 - r) * unit, z, unit, unit, 0.052, color);
  });
}

// Serambi terbuka di tepi timur kanal. Rangka dan tangki ikut batch distrik.
function pavilion(scene: T.Scene, k: Kit) {
  const { box, disc, beam } = k;
  const glass = kit();
  box(3.5, 0.003, -4.76, 9.34, 0.034, 7.72, "#b8cfde");
  box(3.5, 2.65, -8.26, 9.25, 5.3, 0.35, "#327784");
  box(3.5, 0.48, -7.88, 9.3, 0.96, 0.6, ink);
  for (let i = 0; i < 7; i++) {
    const x = -0.37 + i * 1.29;
    box(x, 3, -8.04, 1.17, 3.92, 0.15, i % 2 ? "#5aaeaf" : "#7dc8cc");
    box(x, 3.65, -7.93, 0.08, 2.6, 0.09, enamel);
  }
  for (const side of [-1, 1]) {
    const x = 3.5 + side * 4.45;
    box(x, 0.49, -4.8, 0.38, 0.98, 7, ink);
    box(x, 1, -4.8, 0.46, 0.16, 7, copper);
    for (let j = 0; j < 4; j++) {
      box(x, 2.64, -1.35 - j * 2.3, 0.27, 5.28, 0.28, iron);
      if (j < 3) glass.box(x, 3.02, -2.5 - j * 2.3, 0.07, 3.9, 2.21, aqua);
    }
    box(x, 2.7, -1.3, 0.45, 5.4, 0.52, enamel);
    box(x, 0.56, -1.3, 0.68, 1.12, 0.68, cobalt);
    box(x, 2.72, -1.01, 0.13, 2.6, 0.08, violet);
    box(x, 5.22, -4.8, 0.45, 0.35, 7.62, iron);
    for (let i = 0; i < 4; i++) {
      const z = -1.22 - i * 2.38;
      beam(x, 5.29, 3.5, 7.25, z, 0.23, enamel);
      if (i < 3)
        glass.box(3.5 + side * 2.225, 6.27, z - 1.19, 4.88, 0.095, 2.36, "#38cfe5", -side * 0.415);
    }
    box(3.5 + side * 2.2, 6.26, -4.8, 0.15, 0.18, 7.3, iron);
    box(3.5 + side * 3.9, 2.52, -5.45, 0.22, 4.78, 0.22, copper);
    for (const y of [0.75, 2.65, 4.51]) box(3.5 + side * 3.9, y, -5.45, 0.36, 0.19, 0.36, gold);
  }
  box(3.5, 7.25, -4.78, 0.34, 0.3, 7.58, copper);
  box(3.5, 5.2, -1.27, 9.55, 0.63, 0.48, ink);
  box(3.5, 4.88, -1.28, 9.35, 0.1, 0.5, violet);
  box(3.5, 5.46, -1.28, 9.35, 0.09, 0.51, enamel);
  // Lambang lab: labu ukur berisi larutan.
  disc(3.5, 5.88, -0.93, 0.92, 0.29, cobalt, 12);
  disc(3.5, 5.88, -0.76, 0.8, 0.11, dark, 12);
  for (const side of [-1, 1]) {
    const x = 3.5 + 0.14 * side;
    beam(x, 6.37, x, 5.99, -0.66, 0.086, enamel);
    beam(x, 5.99, 3.5 + 0.47 * side, 5.46, -0.66, 0.085, enamel);
  }
  box(3.5, 6.4, -0.66, 0.53, 0.1, 0.1, enamel);
  box(3.5, 5.45, -0.66, 1, 0.092, 0.09, enamel);
  box(3.5, 5.57, -0.66, 0.7, 0.14, 0.08, mint);
  box(3.5, 5.7, -0.66, 0.5, 0.12, 0.08, mint);
  for (const s of [-1, 1]) box(3.5 + s * 2.69, 5.15, -1.02, 2.94, 0.13, 0.09, aqua);

  // Tabung masukan dan hasil menggunakan tanda ukur yang sama.
  for (const [i, x] of [1.02, 3.5, 5.98].entries()) {
    box(x, 0.36, -3.66, 1.86, 0.7, 1.63, iron);
    box(x, 0.74, -3.66, 1.74, 0.12, 1.54, gold);
    box(x, 2.24, -4.16, 1.36, 3.08, 0.16, dark);
    for (const s of [-1, 1]) {
      box(x + s * 0.64, 2.3, -3.42, 0.13, 3.07, 0.21, enamel);
      glass.box(x + s * 0.63, 2.31, -3.81, 0.08, 2.91, 0.69, aqua);
    }
    for (let j = 0; j < 8; j++) {
      box(x - 0.51, 1.04 + j * 0.35, -3.22, 0.18, 0.05, 0.09, ivory);
      if (j < [3, 5, 0][i]!)
        box(x, 1.04 + j * 0.35, -3.67, 0.88, 0.27, 0.7, i === 0 ? aqua : violet);
    }
    glass.box(x, 2.28, -3.29, 1.16, 2.96, 0.045, "#a4ffff");
    box(x, 3.76, -3.66, 1.71, 0.21, 1.46, steel);
    box(x, 4.23, -3.53, 1.61, 0.85, 1.12, ink);
    box(x, 4.72, -3.52, 1.66, 0.13, 1.16, copper);
    if (i !== 2) glyph(k, i === 0 ? "3" : "5", x - 0.25, 4.23, -2.94, i === 0 ? aqua : violet);
    glyph(k, "x", x + 0.25, 4.23, -2.94, enamel);
    box(x, 0.37, -2.81, 1.38, 0.29, 0.09, dark);
    if (i < 2) glyph(k, i === 0 ? "+" : "=", x + 1.24, 4.23, -2.94, gold);
  }
  for (let i = 0; i < 5; i++) box(5.5 + i * 0.24, 0.37, -2.75, 0.16, 0.16, 0.065, steel);
  for (const x of [1.02, 3.5]) {
    box(x, 0.39, -2.72, 0.81, 0.07, 0.08, copper);
  }
  const pane = glass.finish(scene, "lab-glass");
  pane.material.transparent = true;
  pane.material.opacity = 0.29;
  pane.material.depthWrite = false;
}

function scientist(scene: T.Scene) {
  const root = new T.Group();
  root.name = "Sigma";
  root.position.set(-0.32, 0, 0.37);
  scene.add(root);
  const body = kit(),
    head = kit(),
    arm = kit();
  body.part(
    new T.CircleGeometry(1, 18).rotateX(-Math.PI / 2).scale(0.94, 1, 0.55),
    "#907f85",
    -0.16,
    0.025,
    0,
  );
  for (const s of [-1, 1]) {
    const x = s * 0.27;
    body.box(x, 0.17, 0.04, 0.41, 0.31, 0.65, ink);
    body.box(x, 0.64, 0, 0.24, 0.83, 0.29, steel);
    body.box(x, 0.56, 0.135, 0.27, 0.19, 0.11, cobalt);
    body.box(x, 1.15, 0, 0.51, 0.67, 0.67, enamel);
    body.box(s * 0.46, 1.58, 0, 0.105, 1.02, 0.68, cobalt);
    body.box(s * 0.24, 1.83, 0.36, 0.18, 0.63, 0.1, ivory, s * -0.42);
    body.box(s * 0.59, 1.97, 0, 0.3, 0.34, 0.45, violet);
    body.disc(s * 0.59, 1.97, 0.25, 0.19, 0.08, gold, 8);
    body.box(x, 0.55, 0.22, 0.31, 0.15, 0.1, iron);
    head.box(s * 0.58, 0, 0, 0.14, 0.46, 0.49, iron);
    head.box(s * 0.68, 0, 0, 0.12, 0.3, 0.3, gold);
  }
  body.box(0, 1.69, 0, 0.88, 0.91, 0.62, enamel);
  body.box(0, 1.83, 0.33, 0.33, 0.61, 0.06, ink);
  body.box(0.28, 1.55, 0.36, 0.26, 0.15, 0.09, cobalt);
  body.box(0, 2.19, 0, 0.28, 0.44, 0.3, copper);
  body.box(-0.69, 1.72, 0, 0.21, 0.65, 0.24, iron, -0.22);
  body.box(-0.7, 1.42, 0.22, 0.27, 0.27, 0.58, ink);
  body.box(-0.57, 1.51, 0.58, 0.8, 0.55, 0.09, cobalt, -0.12);
  body.box(-0.57, 1.51, 0.64, 0.66, 0.4, 0.05, "#265271", -0.12);
  for (let i = 0; i < 3; i++)
    body.box(-0.8 + i * 0.18, 1.47, 0.68, 0.09, 0.1 + 0.09 * i, 0.04, mint);
  body.box(0, 1.77, -0.34, 0.53, 0.58, 0.12, cobalt);
  for (const y of [1.66, 1.78, 1.9]) body.box(0, y, -0.413, 0.33, 0.037, 0.024, aqua);
  body.finish(root, "sigma-coat");
  head.box(0, 0, 0, 1.08, 0.9, 0.72, enamel);
  head.box(0, 0.46, -0.09, 0.82, 0.14, 0.55, steel);
  head.box(0.32, 0.66, 0, 0.08, 0.39, 0.09, copper);
  head.box(0.32, 0.91, 0, 0.17, 0.17, 0.17, mint);
  head.disc(0, 0, 0.4, 0.49, 0.26, ink, 12);
  head.disc(0, 0, 0.57, 0.41, 0.14, gold, 12);
  head.disc(0, 0, 0.68, 0.335, 0.14, dark, 12);
  const visor = head.finish(root, "sigma-scope", 0, 2.73, 0);
  const eye = kit();
  eye.disc(0, 0, 0, 0.224, 0.05, aqua);
  eye.disc(0.035, 0.02, 0.04, 0.12, 0.05, cobalt);
  eye.disc(-0.05, 0.09, 0.08, 0.067, 0.04, ivory);
  const iris = eye.finish(visor, "sigma-iris", 0, 0, 0.76);
  arm.box(0.17, -0.18, 0, 0.18, 0.65, 0.19, iron, 0.63);
  arm.box(0.39, -0.34, 0.18, 0.22, 0.28, 0.51, steel);
  arm.box(0.43, -0.27, 0.46, 0.59, 0.16, 0.25, ink);
  for (const s of [-1, 1]) {
    const x = 0.43 + s * 0.17;
    arm.box(x, 0.04, 0.47, 0.18, 0.58, 0.2, s < 0 ? aqua : violet);
    arm.box(x, 0.36, 0.47, 0.23, 0.1, 0.23, gold);
  }
  const tubes = arm.finish(root, "sigma-samples", 0.58, 1.96, 0);
  const sign = kit();
  sign.box(0, 0.13, 0, 0.14, 0.4, 0.14, gold);
  sign.box(0, -0.23, 0, 0.14, 0.14, 0.14, gold);
  const mark = sign.finish(root, "sigma-marker", 0, 4.17, 0);
  return (dt: number, t: number, x: number, z: number, active: boolean, complete: boolean) => {
    const dx = x - root.position.x,
      dz = z - root.position.z;
    const target = Math.hypot(dx, dz) < 6 ? Math.atan2(dx, dz) : -0.55;
    const diff = target - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(dt * 5, 1);
    visor.rotation.z = 0.08 * Math.sin(t * 2);
    iris.position.x = 0.054 * Math.sin(t * 2.8);
    tubes.rotation.z = (active ? 0.74 : 0.08) + 0.17 * Math.sin(t * 2.25);
    mark.visible = !complete;
    mark.position.y = 4.17 + 0.09 * Math.sin(t * 2);
  };
}

export function laboratory(scene: T.Scene, k: Kit, walls: Collider[]) {
  pavilion(scene, k);
  walls.push({ kind: "box", minX: -1.15, maxX: 8.16, minZ: -8.46, maxZ: -2.79, top: 7.4 });
  for (const x of [-0.95, 7.95])
    walls.push({ kind: "box", minX: x - 0.3, maxX: x + 0.3, minZ: -2.81, maxZ: -1, top: 6 });
  walls.push({ kind: "circle", x: -0.32, z: 0.37, r: 0.71, top: 3.5 });
  const face = scientist(scene);
  const result = kit(),
    question = kit(),
    cells = kit(),
    progress = kit();
  glyph(result, "8", 5.73, 4.23, -2.94, mint);
  glyph(question, "?", 5.73, 4.23, -2.94, gold);
  const eight = result.finish(scene, "sigma-answer");
  const unknown = question.finish(scene, "sigma-question");
  for (let i = 0; i < 8; i++)
    cells.box(5.98, 1.04 + i * 0.35, -3.67, 0.88, 0.27, 0.7, i < 3 ? aqua : violet);
  const output = cells.finish(scene, "sigma-output");
  for (let i = 0; i < 5; i++) progress.box(5.5 + i * 0.24, 0.37, -2.69, 0.16, 0.16, 0.065, mint);
  const lamps = progress.finish(scene, "sigma-mastery");
  let trial = Infinity;
  return {
    testRun() {
      trial = 0;
    },
    update(dt: number, time: number, x: number, z: number, count: number, reduced: boolean) {
      trial += dt;
      const complete = count === 5;
      const active = complete || trial < 5;
      const filled = active ? (complete || reduced ? 8 : Math.min(8, Math.floor(trial * 5))) : 0;
      output.geometry.setDrawRange(0, 36 * filled);
      output.visible = filled > 0;
      eight.visible = filled === 8;
      unknown.visible = !eight.visible;
      lamps.visible = count > 0;
      lamps.geometry.setDrawRange(0, 36 * count);
      face(reduced ? 1 : dt, time, x, z, active, complete);
    },
  };
}
