import * as T from "three";
import { sites } from "@/learning/geometry/bank";
import { kit, type Kit } from "../forge/kit";
import type { WorldData } from "../hubWorld";
import type { PlayerState } from "../../engine/player";
import { guide } from "./guides";

export type Shape = (typeof sites)[number]["code"];
export interface PrismControls {
  project: (code: Shape) => void;
  setMastery: (done: readonly boolean[]) => void;
  land: (p: PlayerState) => void;
}
const stone = "#efdece",
  shade = "#b2abc9",
  purple = "#8643ce",
  violet = "#49246e",
  gold = "#ffbe38",
  light = "#fff69d",
  blue = "#63efff",
  leaf = "#83c53e";

function crystal(k: Kit, x: number, y: number, z: number, r: number) {
  const g = new T.OctahedronGeometry(r).scale(0.74, 1.17, 0.74);
  g.setIndex(Array.from({ length: g.getAttribute("position").count }, (_, i) => i));
  k.part(g, "#c955ff", x, y, z);
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      k.beam(x, y + s * r * 1.17, x + d * r * 0.74, y, z + 0.025, 0.048 * r, "#ffdbff");
  k.box(x, y, z + 0.02, 1.49 * r, 0.044 * r, 0.045 * r, "#ffdfff");
}
function tree(k: Kit, x: number, y: number, z: number, h: number) {
  k.box(x, y + h * 0.35, z, h * 0.17, h * 0.74, h * 0.17, "#82523c");
  k.box(x, y + h * 0.73, z, h * 0.83, h * 0.36, h * 0.78, "#61a139");
  k.box(x + h * 0.1, y + h * 0.92, z, h * 0.57, h * 0.26, h * 0.55, leaf);
  k.box(x - h * 0.34, y + h * 0.6, z + 0.14, h * 0.43, h * 0.23, h * 0.43, "#a1d347");
}
function island(k: Kit, x: number, y: number, z: number, w: number, d: number) {
  for (let i = 0; i < 4; i++)
    k.box(
      x,
      y - 1.12 - i * 1.55,
      z,
      w * (1 - i * 0.22),
      1.68,
      d * (1 - i * 0.22),
      ["#9290ae", "#736f98", "#68608b", "#55517e"][i]!,
    );
  k.box(x, y - 0.19, z, w + 0.06, 0.42, d + 0.06, leaf);
}
function horizon(scene: T.Scene, k: Kit) {
  scene.fog = new T.Fog("#c2e6ff", 23, 68);
  const sky = new T.Mesh(
    new T.SphereGeometry(98, 24, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying float h; void main(){h=position.y/98.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying float h;void main(){
 gl_FragColor=vec4(mix(vec3(.86,.88,1.),vec3(.053,.30,.95),smoothstep(-.28,.44,h)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -4;
  scene.add(sky);
  for (let i = 0; i < 19; i++) {
    const a = (i * 2 * Math.PI) / 19,
      x = 36 * Math.sin(a),
      z = -36 * Math.cos(a),
      y = 2 + ((i * 7) % 9),
      w = 4 + (i % 4);
    island(k, x, y, z, w, w * 0.85);
    tree(k, x, y, z, 2.7);
    if (i % 2)
      for (let j = 0; j < 3; j++)
        k.box(
          x + 0.3 * j,
          y - 7 + j,
          z + w * 0.43,
          0.33,
          14 - j * 2,
          0.39,
          j === 1 ? blue : "#41c3fa",
        );
    k.box(x, 15 + (i % 4), z, 7, 0.81, 2, stone);
    k.box(x - 1, 16 + (i % 4), z, 3, 1.4, 2, stone);
    k.box(x * 0.61, -6 - (i % 4), z * 0.61, 9, 1, 5, "#ffffff");
  }
}
function peak(k: Kit, x: number, y: number, z: number, r: number) {
  for (const s of [-1, 1]) {
    k.beam(x + s * r, y, x, y + r, z, 0.24 * r, stone);
    k.beam(x + s * r * 0.88, y, x, y + r * 0.88, z + 0.12 * r, 0.05 * r, gold);
  }
}
function lamp(k: Kit, x: number, z: number) {
  k.box(x, 0.84, z, 0.6, 1.68, 0.6, stone);
  k.box(x, 0.91, z + 0.31, 0.48, 1.32, 0.06, purple);
  for (const s of [-1, 1]) k.beam(x + s * 0.18, 0.76, x, 1.12, z + 0.36, 0.045, stone);
  k.box(x, 0.76, z + 0.36, 0.38, 0.045, 0.05, stone);
  k.box(x, 1.72, z, 0.78, 0.15, 0.78, gold);
  k.box(x, 2.06, z, 0.48, 0.56, 0.48, light);
  k.box(x, 2.37, z, 0.55, 0.08, 0.55, gold);
}
function shrine(k: Kit) {
  const { box } = k;
  island(k, 0, 4, -25, 14, 11);
  peak(k, 0, 5, -23, 8);
  box(0, 6, -25, 8, 4, 4, stone);
  box(0, 6, -22.91, 3.7, 4, 0.26, violet);
  box(0, 5.85, -22.71, 2.5, 3.7, 0.14, "#bd69ff");
  crystal(k, 0, 9, -22, 1.9);

  for (const s of [-1, 1]) {
    tree(k, 5 * s, 4, -21, 3.4);
    for (let i = 0; i < 5; i++) box(s * 6, 2.1 - i * 1.5, -21 + i * 0.42, 1.7, 2.4, 1, blue);
    const x = s * 3.82;
    box(x, 4.46, -8, 2, 8.92, 2, stone);
    box(x, 4.68, -6.98, 1.36, 7.72, 0.14, violet);
    box(x, 4.68, -6.86, 0.15, 7.72, 0.09, blue);
    crystal(k, x, 5.8, -6.75, 0.96);
    for (const y of [1, 2.1, 8.3, 9.1]) {
      box(x, y, -8, 2.55, 0.45, 2.55, stone);
      box(x, y - 0.28, -8, 2.35, 0.13, 2.35, gold);
    }
    crystal(k, x, 10, -8, 1.04);
    for (const d of [-1, 1]) box(x + d * 0.84, 4.7, -6.79, 0.25, 7.3, 0.34, stone);
  }
}
function temple(k: Kit) {
  const { box, beam, disc } = k;
  box(-13, 3.48, -5, 10, 6.96, 3, stone);
  box(-13, 3.29, -3.47, 8.5, 6.58, 0.16, "#55446e");
  for (let i = 0; i < 4; i++) box(-13, 7 + i * 0.48, -5, 10 - i * 1.8, 0.51, 3, stone);
  for (const s of [-1, 1]) {
    const x = -13 + s * 4.45;
    box(x, 3.52, -3.43, 1, 7, 1.3, stone);
    for (const y of [1, 5.9]) box(x, y, -3.43, 1.1, 0.32, 1.4, purple);
    box(x, 5.35, -2.71, 0.64, 0.26, 0.17, light);
    beam(-13 + s * 0.64, 6.85, -13, 7.95, -3.23, 0.13, light);
  }
  box(-13, 6.85, -3.23, 1.36, 0.13, 0.13, light);
  for (let i = 0; i <= 24; i++) {
    const a = (i * Math.PI) / 24,
      cos = Math.cos(a),
      sin = Math.sin(a);
    if (i < 24)
      beam(
        -13 + 3.54 * cos,
        1.62 + 3.54 * sin,
        -13 + 3.55 * Math.cos(a + 0.133),
        1.62 + 3.55 * Math.sin(a + 0.133),
        -3.29,
        0.095,
        gold,
      );
    box(-13 + 3.29 * cos, 1.62 + 3.29 * sin, -3.24, i % 4 ? 0.28 : 0.56, 0.085, 0.095, light, a);
  }
  for (let i = 0; i < 4; i++)
    box(
      -13,
      0.17 + i * 0.32,
      -2.03 - i * 0.17,
      8.2 - i * 0.45,
      0.34,
      2.8 - i * 0.32,
      i % 2 ? stone : shade,
    );
  box(-13, 1.62, -2.7, 6.6, 0.13, 0.15, gold);
  beam(-13, 1.62, -11.5, 4.218, -2.82, 0.1, blue);
  disc(-13, 1.62, -2.25, 0.45, 0.31, gold, 16);
  disc(-13, 1.62, -2.05, 0.25, 0.14, violet);
}
function city(k: Kit) {
  for (const [x, z, r] of [
    [10, -5, 2],
    [14, -8, 2.8],
    [17, -4, 2],
  ] as const) {
    k.box(x, 1.52, z, 2 * r, 3.04, 3, stone);
    k.box(x, 1.33, z + 1.53, 1.45, 2.66, 0.13, "#875443");
    for (let j = 0; j < 5; j++)
      k.box(x, 3 + j * r * 0.2, z, 2 * r * (1 - j * 0.2), r * 0.2, 3, purple);
    peak(k, x, 3, z + 1.6, r);
    for (let j = -2; j <= 2; j++)
      k.box(x + j * 0.56, 2.74, z + 2, 0.56, 0.23, 1.23, j % 2 ? stone : "#b88dec");
  }
  tree(k, 18, 0, -1, 4.4);
}

function frames(scene: T.Scene, k: Kit) {
  const ray = kit(),
    frame = kit(),
    triangle = kit();
  ray.box(1.55, 0, 0, 3.1, 0.22, 0.22, light);
  ray.box(2.94, 0, 0, 0.42, 0.42, 0.42, gold, Math.PI / 4);
  const arm = ray.finish(scene, "angle-ray", -13, 1.62, -2.48);
  for (const s of [-1, 1]) {
    frame.box(2 * s, 0, 0, 0.12, 3, 0.14, gold);
    frame.box(0, s * 1.5, 0, 4.12, 0.12, 0.14, gold);
    k.box(-2 + s * 0.67, 1.48, -4, 0.08, 1, 0.1, blue);
    k.box(-2, 1.48 + s * 0.5, -4, 1.4, 0.08, 0.1, blue);
  }
  const rect = frame.finish(scene, "scale-frame", 0.95, 2.16, -4.4);
  for (const [f, x, y, t] of [
    [1, 10.9, 0.72, k],
    [3, 0, 0, triangle],
  ] as const) {
    t.beam(x, y, x + f * 1.2, y, -1.82, 0.13, gold);
    t.beam(x, y, x, y + f * 0.9, -1.82, 0.13, gold);
    t.beam(x + f * 1.2, y, x, y + f * 0.9, -1.82, 0.13, gold);
  }
  const tri = triangle.finish(scene, "triangle-frame", 12.45, 0.72, 0);
  return (a: number, b: number, c: number, z: number) => {
    const lift = T.MathUtils.smoothstep(-z, 1, 4);
    rect.position.y = 2.16 + lift * 3.2;
    arm.rotation.z = T.MathUtils.degToRad(20 + 40 * a);
    rect.scale.x = (2 + b) / 3;
    tri.scale.setScalar((2 + c) / 3);
  };
}

export function skylands(scene: T.Scene): WorldData {
  const k = kit(),
    { box } = k;
  horizon(scene, k);
  shrine(k);
  temple(k);
  city(k);
  const zones: [number, number, number, number][] = [];
  function floor(x: number, z: number, w: number, d: number, bridge = false) {
    zones.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
    if (!bridge) island(k, x, -0.34, z, w, d);
    box(x, -0.21, z, w, 0.38, d, shade);
    for (let i = 0; i < w; i += 2)
      for (let j = 0; j < d; j += 2) {
        const a = Math.min(2, w - i),
          b = Math.min(2, d - j);
        box(
          x - w / 2 + i + a / 2,
          -0.05,
          z - d / 2 + j + b / 2,
          a - 0.037,
          0.1,
          b - 0.037,
          (i * 7 + j * 3) % 10 ? "#deccc2" : "#cbb9b5",
        );
      }
  }
  floor(0, 11, 10, 6);
  floor(0, 6, 5, 4, true);
  floor(0, -3, 10, 14);
  for (const s of [-1, 1]) {
    floor(14 * s, -2, 10, 14);
    floor(7 * s, 2, 4, 4, true);
    for (const z of [0.1, 3.9]) {
      box(7 * s, 0.77, z, 4, 0.17, 0.21, stone);
      for (let j = 0; j < 4; j++) {
        const x = (5.5 + j) * s;
        box(x, 0.35, z, 0.15, 0.7, 0.16, shade);
        k.beam(x - 0.5, -0.18, x, -1.12, z, 0.19, stone);
        k.beam(x + 0.5, -0.18, x, -1.12, z, 0.19, stone);
      }
    }
    for (const z of [4.24, 7.82]) {
      lamp(k, s * 2.41, z);
    }
    box(s * 2.4, 0.77, 6, 0.22, 0.2, 3.6, stone);
    for (let j = 0; j < 4; j++) box(s * 2.4, 0.38, 4.5 + j, 0.18, 0.76, 0.19, stone);
    for (const z of [4.22, 1.2]) lamp(k, 17.8 * s, z);
    for (const x of [4.26, 16.3]) {
      box(s * x, 0.22, 3.45, 1.45, 0.44, 1.13, shade);
      box(s * x, 0.53, 3.45, 1.4, 0.25, 1.08, leaf);
      for (let j = -1; j <= 1; j++)
        crystal(k, s * x + j * 0.4, 0.92 + (j ? 0 : 0.25), 3.45, j ? 0.31 : 0.54);
    }
  }
  for (const x of [-17.8, 18]) tree(k, x, 0, -7, 5);
  for (const x of [-4.35, 4.35]) {
    const length = 3,
      center = 12;
    box(x, 0.32, center, 1.25, 0.64, length, shade);
    box(x, 0.74, center, 1.2, 0.22, length, leaf);
    for (let i = 0; i < length; i++) {
      crystal(k, x, 1.21, center - length / 2 + 0.5 + i, 0.43);
      box(x - 0.34, 0.98, center - length / 2 + 0.5 + i, 0.22, 0.32, 0.27, "#579633");
    }
  }
  floor(14, 6, 4, 2, true);
  for (const s of [-1, 1]) {
    const x = s * 6.36;
    box(x, 1.67, 3.83, 0.29, 3.34, 0.33, gold);
    box(x - s * 0.58, 3.14, 3.83, 1.4, 0.13, 0.19, gold);
    box(x - s * 0.64, 2.16, 3.83, 0.98, 1.84, 0.09, purple);
    box(x - s * 0.64, 1.25, 3.83, 0.98, 0.09, 0.14, gold);
    for (const d of [-1, 1])
      k.beam(x - s * 0.64 + d * 0.29, 1.95, x - s * 0.64, 2.54, 3.91, 0.07, stone);
    box(x - s * 0.64, 1.95, 3.91, 0.65, 0.07, 0.09, stone);
    box(x, 0.3, 3.83, 0.7, 0.6, 0.7, stone);
    crystal(k, x, 3.57, 3.83, 0.34);
    for (const z of [7.8, 4.3]) {
      box(s * 2.12, 0.008, z + 0.24, 1.03, 0.012, 0.84, "#a79ab0", 0, 0.25);
    }
    if (s === 1) for (const z of [8.38, 8.68]) box(0, 0.007, z, 5, 0.012, 0.09, gold);
    box(s * 2.12, 0.007, 6, 0.09, 0.012, 4, purple);
  }
  for (const x of [10, 14, 17]) {
    const z = x === 14 ? -6.41 : x === 10 ? -3.41 : -2.41;
    box(x, 1.26, z, 1.05, 2.45, 0.11, "#533859");
    box(x, 0.15, z + 0.24, 1.8, 0.3, 0.6, shade);
    for (const d of [-1, 1]) {
      box(x + d * 1.42, 1.62, z, 0.73, 1.13, 0.17, violet);
      box(x + d * 1.42, 1.62, z + 0.1, 0.59, 0.99, 0.07, light);
      box(x + d * 1.42, 1.62, z + 0.16, 0.08, 1, 0.09, stone);
    }
  }
  for (const x of [-13, 0, 13]) {
    for (const d of [-1, 1]) box(x + d * 0.53, 0.008, 2, 0.11, 0.012, 1.52, "#ab83b9", 0, d * 0.78);
  }
  for (const [x, y, z] of [
    [-23, 7, -14],
    [22, 9, -17],
    [12, 8, -22],
    [-10, 7, -19],
  ] as const) {
    island(k, x, y, z, 4.6, 3.7);
    tree(k, x, y, z, 2.4);
    for (let j = 0; j < 3; j++)
      box(
        x + j * 0.27,
        y - 4 + j * 0.35,
        z + 1.9,
        0.28,
        8 - j * 0.7,
        0.31,
        j === 1 ? blue : "#17c4f7",
      );
  }
  for (const [x, z] of [
    [6.7, 9.4],
    [9.3, 8.6],
    [11.8, 8.4],
  ] as const) {
    floor(x, z, 1.6, 1.6, true);
    box(x, 0.008, z, 1.4, 0.012, 1.4, purple);
  }
  const shortcut = kit();
  shortcut.box(-5.8, 0, 6.85, 1.6, 0.19, 5.7, stone);
  shortcut.box(-5.8, 0.102, 6.85, 0.29, 0.03, 5.6, purple);
  shortcut.box(-7.8, 0, 4.4, 2.4, 0.19, 1.6, stone);

  const path = shortcut.finish(scene, "prism-shortcut", 0, -0.096, 0);
  path.visible = false;
  const animate = frames(scene, k);
  const prism = kit();
  crystal(prism, 0, 0, 0, 1.56);
  const gem = prism.finish(scene, "prism", 0, 6.5, -6);
  const people = sites.map((s, i) =>
    guide(scene, s.npc, (i - 1) * 13 + (i === 2 ? 2.4 : -2.5), 0.06),
  );
  const colliders: WorldData["colliders"] = [];
  function wall(x: number, z: number, w: number, d: number, top = 5) {
    colliders.push({
      kind: "box",
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      top,
    });
  }
  wall(-14, -5, 10, 8);
  wall(14, -5.5, 10, 7.4);
  // Step heights stay below STEP_UP even for the sprint substeps.
  const steps = 84,
    run = 13.44 / steps;
  zones.push([-2.5, 2.5, -19.84, -6.4], [-6.9, 6.9, -22, -19.5]);
  for (let i = 0; i < steps; i++) {
    const z = -6.4 - (i + 0.5) * run,
      h = (4 * (i + 1)) / steps;
    wall(0, z, 5, run, h);
    box(0, h / 2, z, 5, h, run, i % 4 === 0 ? shade : stone);
  }
  wall(0, -21.42, 14, 3.16, 4);
  box(0, 3.99, -21.42, 14, 0.04, 3.16, stone);
  for (const s of [-1, 1]) {
    wall(s * 3.82, -8, 2.1, 2.1, 13);
    wall(s * 5, -21, 1, 1, 9);
    for (let i = 0; i <= 7; i++) {
      const z = -6.4 - i * 1.92,
        y = (4 * i) / 7;
      box(s * 2.47, y + 0.54, z, 0.24, 1.36, 0.24, stone);
      box(s * 2.47, y + 1.25, z, 0.32, 0.18, 0.32, gold);
      if (i < 7) box(s * 2.47, y + 1.05, z - 0.96, 0.18, 0.16, 2.05, stone);
    }
  }
  for (const s of [-1, 1]) {
    wall(s * 2.4, 6, 0.24, 4);
    wall(s * 4.35, 12, 1.25, 3);
    wall(7 * s, 0.1, 4, 0.2);
    wall(7 * s, 3.9, 4, 0.2);
    for (const x of [4.26, 16.3]) wall(x * s, 3.45, 1.45, 1.13);
  }
  for (const p of people) {
    const shadow = new T.CylinderGeometry(0.87, 0.87, 0.01, 10).scale(1.37, 1, 0.59);
    k.part(shadow, "#9c8a9f", p.root.position.x - 0.31, 0.006, p.root.position.z + 0.14);
  }
  for (const p of people)
    colliders.push({ kind: "circle", x: p.root.position.x, z: p.root.position.z, r: 0.6, top: 3 });
  k.finish(scene, "Prism Skylands");
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let elapsed = 0,
    done: readonly boolean[] = [];
  const timers = [Infinity, Infinity, Infinity],
    levels = [0, 0, 0];
  const controls: PrismControls = {
    project(code) {
      timers[sites.findIndex((s) => s.code === code)] = 0;
    },
    setMastery(value) {
      done = value;
    },
    land(p) {
      if (!p.grounded || zones.some(([l, r, b, f]) => p.x >= l && p.x <= r && p.z >= b && p.z <= f))
        return;
      Object.assign(p, { x: 0, z: 10, y: 0, vx: 0, vz: 0, vy: 0 });
    },
  };
  return {
    prism: controls,
    colliders,
    spawn: { x: 0, z: 10, rotY: Math.PI },
    bound: 22,
    interactables: sites.map(({ name, npc }, i) => ({
      id: String(i),
      x: (i - 1) * 13,
      z: 2,
      range: 4,
      prompt: npc + " · " + name,
      action: { type: "guardian" },
    })),
    setQuality() {
      scene.fog = new T.Fog("#c2e6ff", 23, 68);
    },
    onInteract() {},
    update(dt, x, z) {
      if (!reduced) elapsed += dt;
      gem.position.y = 6.5 + 0.23 * Math.sin(elapsed);
      gem.rotation.y = 0.28 * Math.sin(elapsed);
      people.forEach((p, i) => {
        timers[i] = timers[i]! + dt;
        const target = done[i] || timers[i]! < 7 ? 1 : 0;
        levels[i] = T.MathUtils.lerp(levels[i]!, target, reduced ? 1 : Math.min(1, dt * 6));
        p.update(elapsed, x, z, target === 1);
      });
      if (!path.visible && levels[0]! > 0.95) {
        path.visible = true;
        zones.push([-6.6, -5, 4, 9.7], [-9, -6.6, 3.6, 5.2]);
      }
      animate(levels[0]!, levels[1]!, levels[2]!, z);
    },
  };
}
