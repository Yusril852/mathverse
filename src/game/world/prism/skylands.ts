import {
  stops,
  gate,
  hub,
  heights,
  radius,
  spans,
  support,
  events,
  discoveries,
  shortcut,
  skala,
} from "./plan";
import type { XY } from "../forge/plan";
import * as T from "three";
import { sites } from "@/learning/geometry/bank";
import { kit, type Kit } from "../forge/kit";
import type { WorldData } from "../hubWorld";
import type { PlayerState } from "../../engine/player";
import { guide } from "./guides";

export type Shape = (typeof sites)[number]["code"];
export interface PrismControls {
  readonly shortcutOpen: boolean;
  project: (code: Shape) => void;
  setMastery: (done: readonly boolean[]) => void;
  land: (p: PlayerState) => number;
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
function horizon(scene: T.Scene) {
  scene.fog = new T.Fog("#c2e6ff", 32, 96);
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
  return sky;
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
  island(k, 0, 4, -19.5, 14, 8);
  peak(k, 0, 5, -17, 8);
  box(0, 6, -19, 8, 4, 4, stone);
  box(0, 6, -16.91, 3.7, 4, 0.26, violet);
  box(0, 5.85, -16.71, 2.5, 3.7, 0.14, "#bd69ff");
  crystal(k, 0, 9, -16, 1.9);

  for (const s of [-1, 1]) {
    tree(k, 5 * s, 4, -17, 3.4);
    for (let i = 0; i < 5; i++) box(s * 6, 2.1 - i * 1.5, -17 + i * 0.42, 1.7, 2.4, 1, blue);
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

function frames(groups: T.Group[], k: Kit, cityKit: Kit) {
  const ray = kit(),
    frame = kit(),
    triangle = kit();
  ray.box(1.55, 0, 0, 3.1, 0.22, 0.22, light);
  ray.box(2.94, 0, 0, 0.42, 0.42, 0.42, gold, Math.PI / 4);
  const arm = ray.finish(groups[0]!, "angle-ray", -13, 1.62, -2.48);
  for (const s of [-1, 1]) {
    frame.box(2 * s, 0, 0, 0.12, 3, 0.14, gold);
    frame.box(0, s * 1.5, 0, 4.12, 0.12, 0.14, gold);
    k.box(-2 + s * 0.67, 1.48, -4, 0.08, 1, 0.1, blue);
    k.box(-2, 1.48 + s * 0.5, -4, 1.4, 0.08, 0.1, blue);
  }
  const rect = frame.finish(groups[1]!, "scale-frame", 0.95, 2.16, -4.4);
  for (const [f, x, y, t] of [
    [1, 10.9, 0.72, cityKit],
    [3, 0, 0, triangle],
  ] as const) {
    t.beam(x, y, x + f * 1.2, y, -1.82, 0.13, gold);
    t.beam(x, y, x, y + f * 0.9, -1.82, 0.13, gold);
    t.beam(x + f * 1.2, y, x, y + f * 0.9, -1.82, 0.13, gold);
  }
  const tri = triangle.finish(groups[2]!, "triangle-frame", 12.45, 0.72, 0);
  return (a: number, b: number, c: number, z: number) => {
    const lift = T.MathUtils.smoothstep(-z, 1, 4);
    rect.position.y = 2.16 + lift * 3.2;
    arm.rotation.z = T.MathUtils.degToRad(20 + 40 * a);
    rect.scale.x = (2 + b) / 3;
    tri.scale.setScalar((2 + c) / 3);
  };
}

// Local +X follows the crossing. The slope uses exactly the same endpoints as support().
function crossing(k: Kit, span: (typeof spans)[number]) {
  const { a, ux, uz, begin, end, y, rise, jump, trail } = span;
  const length = end - begin,
    yaw = -Math.atan2(uz, ux);
  const at = (
    t: number,
    v: number,
    w: number,
    dx: number,
    dy: number,
    dz: number,
    color: string,
    angle = 0,
  ) => {
    k.box(
      a[0] - 90 + ux * (begin + t) - uz * w,
      y + (rise * t) / length + v,
      a[1] - 90 + uz * (begin + t) + ux * w,
      dx,
      dy,
      dz,
      color,
      angle,
      yaw,
    );
  };
  if (jump) {
    for (let j = 0; j <= 4; j++) {
      const t = (length * j) / 4;
      at(t, -0.31, 0, 3.25, 0.62, 3.25, stone);
      at(t, 0.008, 0, 2.92, 0.035, 2.92, purple);
      at(t, 0.031, 0, 1.4, 0.03, 1.4, "#db99ff");
    }
    return;
  }
  const steps = Math.ceil(length / (rise ? 1 : 2)),
    unit = length / steps;
  const slope = Math.atan2(rise, length),
    hyp = Math.hypot(length, rise);
  at(length / 2, -0.47, 0, hyp + 0.08, 0.72, 5.25, shade, slope);
  for (let i = 0; i < steps; i++) {
    const t = unit * (i + 0.5);
    at(t, -0.135, 0, unit - 0.012, 0.27, 5.11, i % 4 ? "#e6d4c6" : "#d4c2c1");
  }
  for (const s of [-1, 1]) {
    at(length / 2, 0.9, 2.48 * s, hyp, 0.19, 0.25, stone, slope);
    at(length / 2, 1.02, 2.48 * s, hyp, 0.06, 0.2, trail === 2 ? gold : purple, slope);
    const count = Math.ceil(length / 3);
    for (let j = 0; j <= count; j++) {
      const t = (length * j) / count;
      at(t, 0.41, s * 2.48, 0.24, 1.03, 0.24, stone);
      if (j === 0 || j === count) {
        at(t, 0.71, 2.48 * s, 0.49, 1.52, 0.51, stone);
        at(t, 1.51, 2.48 * s, 0.64, 0.12, 0.63, gold);
        at(t, 1.8, 2.48 * s, 0.42, 0.48, 0.42, light);
      }
      if (j < count && trail >= 3) {
        const half = length / count / 2;
        for (const d of [-1, 1])
          at(
            t + half + (d * half) / 2,
            -1.25,
            2.4 * s,
            Math.hypot(half, 1.5),
            0.24,
            0.22,
            stone,
            d * Math.atan2(1.5, half) + slope,
          );
      }
    }
  }
}
function terrace(k: Kit, p: XY, y: number) {
  const x = p[0] - 90,
    z = p[1] - 90,
    r = radius(p);
  for (let i = 0; i < 4; i++) {
    const w = r * (1 - i * 0.215);
    k.part(
      new T.CylinderGeometry(w, w * 0.86, 2, 12),
      ["#8785a3", "#696995", "#676290", "#555180"][i]!,
      x,
      y - 1.52 - i * 1.9,
      z,
    );
  }
  k.part(new T.CylinderGeometry(r + 0.14, r + 0.14, 0.63, 24), leaf, x, y - 0.53, z);
  k.part(new T.CylinderGeometry(r, r, 0.28, 32), p === hub ? shade : "#dfcdbe", x, y - 0.14, z);
  k.part(new T.CylinderGeometry(r * 0.73, r * 0.73, 0.04, 24), "#eadbce", x, y - 0.012, z);
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    k.box(
      x + Math.sin(a) * r * 0.7,
      y + 0.014,
      z + Math.cos(a) * r * 0.7,
      0.5,
      0.025,
      0.5,
      j % 2 ? gold : purple,
      0,
      a + 0.785,
    );
  }
  if (p === hub) {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      k.box(x + Math.sin(a) * 3, y + 0.02, z + Math.cos(a) * 3, 1.56, 0.03, 0.18, gold, 0, a);
    }
  }
}
function garden(k: Kit, x: number, y: number, z: number) {
  k.box(x, y + 0.31, z, 2.35, 0.62, 1.58, shade);
  k.box(x, y + 0.7, z, 2.39, 0.19, 1.63, stone);
  k.box(x, y + 0.87, z, 2.28, 0.17, 1.5, leaf);
  for (let n = -1; n <= 1; n++) crystal(k, x + 0.63 * n, y + (n ? 1.29 : 1.65), z, n ? 0.38 : 0.77);
}
function cascade(k: Kit, x: number, y: number, z: number) {
  for (let j = 0; j < 5; j++) {
    const h = 10 + ((j * 7) % 5);
    k.box(x + 0.46 * j, y - h / 2, z, 0.48, h, 0.56, j % 2 ? blue : "#299ce7");
    k.box(x + 0.46 * j, y - h, z, 0.55, 0.64, 0.62, "#b6fbff");
  }
}
function arch(k: Kit, x: number, y: number, z: number, r: number) {
  for (const side of [-1, 1]) {
    k.box(x + side * r, y + 2.65, z, 1.04, 5.3, 1.2, stone);
    for (const h of [0.4, 4.9]) {
      k.box(x + side * r, y + h, z, 1.36, 0.43, 1.4, purple);
      k.box(x + side * r, y + h + 0.27, z, 1.43, 0.12, 1.47, gold);
    }
  }
  peak(k, x, y + 5.22, z, r + 0.45);
  crystal(k, x, y + 5 + r * 0.56, z, r * 0.18);
}
export function skylands(scene: T.Scene): WorldData {
  const sky = horizon(scene);
  const colliders: WorldData["colliders"] = [];
  const zones = new Map<number, Kit>();
  function zone(x: number, z: number) {
    const id = Math.floor(x / 36) * 20 + Math.floor(z / 36);
    if (!zones.has(id)) zones.set(id, kit());
    return zones.get(id)!;
  }
  function block(x: number, z: number, w: number, d: number, top = 6) {
    colliders.push({
      kind: "box",
      minX: x - 90 - w / 2,
      maxX: x - 90 + w / 2,
      minZ: z - 90 - d / 2,
      maxZ: z - 90 + d / 2,
      top,
    });
  }
  for (const span of spans)
    crossing(zone((span.a[0] + span.b[0]) / 2, (span.a[1] + span.b[1]) / 2), span);
  let index = 0;
  const observers: T.Mesh[] = [];
  for (const [p, y] of heights) {
    const [u, v] = p,
      x = u - 90,
      z = v - 90,
      k = zone(u, v);
    terrace(k, p, y);
    index++;
    if (stops.includes(p)) continue;
    // Find an unoccupied bank so scenery never blocks a bridge exit.
    const angles = [...spans, shortcut]
      .filter((s) => s.a === p || s.b === p)
      .map((s) => (s.a === p ? s.b : s.a));
    const free = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6).filter((a) =>
      angles.every((n) => Math.cos(a - Math.atan2(n[1] - v, n[0] - u)) < 0.44),
    );
    const a = free[0] ?? 0,
      dx = Math.cos(a),
      dz = Math.sin(a);
    const ox = x + dx * 3.48,
      oz = z + dz * 3.48;
    const event = discoveries.indexOf(p);
    if (event !== -1) {
      const person = events[event]![3].includes(" · ");
      const model = kit();
      if (person) {
        for (const s of [-1, 1]) {
          model.box(s * 0.21, 0.41, 0, 0.36, 0.82, 0.4, violet);
          model.box(s * 0.53, 1.13, 0, 0.27, 0.67, 0.43, stone, s * 0.24);
          model.box(s * 0.22, 1.98, 0.39, 0.09, 0.14, 0.05, violet);
        }
        model.box(0, 1.1, 0, 0.88, 0.9, 0.61, event % 2 ? purple : "#278ea5");
        model.box(0, 1.04, 0, 0.93, 0.16, 0.64, gold);
        model.box(0, 1.99, 0, 0.89, 0.89, 0.75, "#e6a073");
        model.box(0, 2.39, 0, 1.07, 0.31, 0.95, "#683737");
        model.box(0, 2.06, -0.37, 1, 0.87, 0.3, "#683737");
        model.box(0, 2.67, 0, 1.23, 0.2, 1.18, gold);
      } else {
        model.ring(0, 1.65, 0, 0.94, 0.095, gold);
        crystal(model, 0, 1.65, 0, 0.64);
        k.box(ox, y + 0.34, oz, 1.43, 0.68, 1.36, stone);
        k.box(ox, y + 0.7, oz, 1.48, 0.12, 1.43, purple);
      }
      observers[event] = model.finish(scene, "lookout-" + event, ox, y, oz);
      block(ox + 90, oz + 90, 1.14, 1.14, 2.7);
    } else if (p === hub) {
      arch(k, x, y, z - 3.5, 3.7);
      for (const s of [-1, 1]) {
        garden(k, x + s * 5, y, z + 3);
        block(u + s * 3.7, v - 3.5, 1.1, 1.2);
      }
    } else if (index % 3 === 0) garden(k, ox, y, oz);
    else if (index % 3 === 1) tree(k, ox, y, oz, 3.9);
    else {
      for (const d of [-1, 1])
        k.box(ox + d * 0.59, y + 1.4, oz, 0.68, d === 1 ? 3.6 : 2.8, 0.91, stone);
      crystal(k, ox, y + 3.8, oz, 0.66);
    }
    if (p !== hub && event !== 15 && event !== 0) {
      const h = 5 + (index % 5),
        ax = x + dx * 11,
        az = z + dz * 11;
      island(k, ax, y - 1.7, az, 5, 5);
      if (index % 4 === 0 || event === 1) {
        cascade(k, ax - 1, y - 1.7, az + 2.5);
        tree(k, ax, y - 1.7, az, 4);
      } else if (index % 4 === 1) {
        k.box(ax, y - 1.6 + h * 0.5, az, 1.6, h, 1.61, stone);
        crystal(k, ax, y + h - 1.2, az, 1.1);
      } else if (index % 4 === 2) arch(k, ax, y - 1.7, az, 1.82);
      else for (let j = 0; j < 3; j++) tree(k, ax + j - 1, y - 1.7, az - j, 3 + j);
    }
  }
  // Layer distant islets, cloud banks and suspended waterfalls beyond the playable deck.
  for (let i = 0; i < 46; i++) {
    const a = (i * 2 * Math.PI) / 46,
      x = 115 * Math.sin(a),
      z = 115 * Math.cos(a),
      y = 4 + ((i * 13) % 22);
    const k = zone(x + 90, z + 90);
    island(k, x, y, z, 6, 5);
    tree(k, x, y, z, 3.6);
    if (i % 2) cascade(k, x - 1, y, z + 2.57);
    k.box(x, y + 8, z, 9, 1, 3, stone);
    k.box(x + 1, y + 9, z, 4, 1.3, 3, stone);
  }
  for (let i = 0; i < 100; i++) {
    const x = (i % 10) * 20 - 90,
      z = Math.floor(i / 10) * 20 - 90;
    const k = zone(x + 90, z + 90);
    k.box(x, -7 - (i % 6), z, 12 + (i % 8), 1.31, 6, stone);
    k.box(x + 3, -6 - (i % 6), z, 7, 1.5, 5, stone);
  }
  const start = zone(...gate);
  arch(start, 0, 0, 76.5, 5.3);
  // Three nested triangles mark the southern skyline.
  island(start, 10, 2, 50, 15, 10);
  for (let i = 0; i < 3; i++) {
    peak(start, 10, 2.3 + i * 0.42, 51 - i * 1.7, 5 - i * 0.45);
    start.box(10, 2.21 + i * 0.31, 51 - i * 1.7, 10 - i * 0.9, 0.48, 2.4, stone);
  }
  crystal(start, 10, 4.55, 51, 1.25);
  for (const s of [-1, 1]) {
    const x = 10 + s * 6;
    tree(start, x, 2, 47, 5);
    cascade(start, x - 1, 2, 55);
    for (const y of [2, 8.7, 9.4]) {
      start.box(x, y, 52, 2.52, 0.56, 2.58, stone);
      start.box(x, y + 0.32, 52, 2.52, 0.13, 2.58, gold);
    }
    start.box(x, 5.4, 52, 2, 6.55, 2, stone);
    start.box(x, 5.4, 53, 1.4, 5.89, 0.22, purple);
    crystal(start, x, 5.32, 53.38, 0.97);
    crystal(start, x, 10.8, 52, 1.18);
    lamp(start, s * 3.85, 74.5);
  }
  const cave = zone(27, 155);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) cave.box(-63 + i * s, 8, 65 + 3 * s, 2, 4.15, 1.44, violet);
    crystal(cave, -63 + s, 9.42, 65 + s * 1.47, 0.65);
  }
  cave.box(-63, 10.47, 65, 7.9, 1, 7.45, shade);
  cave.box(-66.65, 8, 65, 1.3, 4, 6, violet);
  crystal(cave, -65, 7.65, 65, 1.32);
  block(23.35, 155, 1.3, 6);
  for (const s of [-1, 1]) block(27, 155 + s * 3, 8, 1.44);

  for (const s of [-1, 1]) {
    garden(start, s * 5.6, 0, 79);
    tree(start, s * 7, 0, 80, 5);
    block(90 + s * 5.3, 166.5, 1, 1);
  }
  const groups = stops.slice(1).map((p, i) => {
    const root = new T.Group();
    root.position.set(p[0] - 90 - (i - 1) * 13, heights.get(p)!, p[1] - 92);
    scene.add(root);
    return root;
  });
  const halls = [kit(), kit(), kit()];
  temple(halls[0]!);
  shrine(halls[1]!);
  city(halls[2]!);
  const animate = frames(groups, halls[1]!, halls[2]!);
  const people = sites.map((s, i) => {
    const root = groups[i]!,
      k = halls[i]!,
      cx = (i - 1) * 13;
    const npc = guide(root, s.npc, cx + (i === 2 ? 2.4 : -2.5), 0.06);
    const px = root.position.x + npc.root.position.x,
      pz = root.position.z + 0.06;
    colliders.push({ kind: "circle", x: px, z: pz, r: 0.61, top: 3 });
    k.part(
      new T.CylinderGeometry(0.96, 0.96, 0.02, 12).scale(1.24, 1, 0.6),
      "#a498b0",
      npc.root.position.x - 0.25,
      0.01,
      0.18,
    );
    for (const sign of [-1, 1]) {
      lamp(k, cx + sign * 4, 4.6);
      garden(k, cx + sign * 6.3, 0, 3.9);
      tree(k, cx + sign * 7.25, 0, -1.9, 4.6);
      const x = cx + sign * 5.85;
      k.box(x, 2.05, -0.17, 0.15, 4.1, 0.16, gold);
      k.box(x + sign * 0.6, 3.76, -0.17, 1.31, 0.16, 0.19, gold);
      k.box(x + sign * 0.69, 2.52, -0.17, 1.16, 2.38, 0.12, purple);
      for (const side of [-1, 1])
        k.beam(x + sign * 0.69 + side * 0.37, 2.13, x + sign * 0.69, 2.86, -0.07, 0.07, light);
      k.box(x + sign * 0.69, 2.13, -0.07, 0.77, 0.07, 0.09, light);
    }
    k.finish(root, s.name);
    return npc;
  });
  block(22, 107.6, 10, 6.7, 10);
  block(158, 109.7, 11.6, 5, 7);
  for (const s of [-1, 1]) block(95 + s * 3.82, 6.2, 2.16, 2.1, 13);
  const high = zone(...skala);
  for (let i = 0; i < 18; i++) {
    const h = (4 * (i + 1)) / 18;
    high.box(5, 22 + h / 2, -83.185 - i * 0.37, 5, h, 0.38, stone);
  }
  const prism = kit();
  crystal(prism, 0, 0, 0, 1.54);
  const gem = prism.finish(groups[1]!, "prism", 0, 6.5, -6);
  const balcony = kit();
  crossing(balcony, shortcut);
  const path = balcony.finish(scene, "prism-shortcut");
  path.visible = false;
  const batches = Array.from(zones, ([id, k]) => k.finish(scene, "sky-isles-" + id));
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let elapsed = 0,
    done: readonly boolean[] = [];
  const timers = [Infinity, Infinity, Infinity],
    levels = [0, 0, 0],
    lit = new Set<number>();
  let safe: XY = gate,
    lastY = 0;
  const controls: PrismControls = {
    get shortcutOpen() {
      return path.visible;
    },
    project(code) {
      timers[sites.findIndex((s) => s.code === code)] = 0;
    },
    setMastery(value) {
      done = value;
    },
    land(p) {
      const point: XY = [p.x + 90, p.z + 90];
      const surface = support(point, path.visible);
      if (Math.abs(p.x - 5) < 2.51 && p.z < -83 && p.z >= -89.8) {
        return (lastY = 22 + Math.min(4, (Math.ceil((-p.z - 83) / 0.37) * 4) / 18));
      }
      if (surface) {
        if (surface.safe && p.grounded) safe = point;
        return (lastY = surface.y);
      }
      if (p.grounded) {
        Object.assign(p, { x: safe[0] - 90, z: safe[1] - 90, vx: 0, vz: 0, vy: 0, y: 0 });
        lastY = support(safe, path.visible)!.y;
      }
      return lastY;
    },
  };
  return {
    prism: controls,
    colliders,
    spawn: { x: 0, z: 78, rotY: Math.PI },
    bound: Math.hypot(90, 90),
    interactables: [
      ...sites.map(({ name, npc }, i) => ({
        id: String(i),
        x: stops[i + 1]![0] - 90,
        z: stops[i + 1]![1] - 90,
        range: 4,
        prompt: npc + " · " + name,
        action: { type: "guardian" as const },
      })),
      ...discoveries.map(([x, z], i) => ({
        id: "view-" + i,
        x: x - 90,
        z: z - 90,
        range: 4.7,
        prompt: events[i]![2],
        action: { type: "message" as const, text: events[i]![3] },
      })),
    ],
    setQuality() {
      scene.fog = new T.Fog("#c2e6ff", 32, 96);
    },
    onInteract(id) {
      if (id.startsWith("view-")) lit.add(Number(id.slice(5)));
    },
    update(dt, x, z) {
      if (!reduced) elapsed += dt;
      sky.position.set(x, lastY, z);
      gem.position.y = 6.5 + 0.23 * Math.sin(elapsed);
      gem.rotation.y = 0.28 * Math.sin(elapsed);
      observers.forEach((mesh, i) => {
        const dx = x - mesh.position.x,
          dz = z - mesh.position.z;
        mesh.visible = dx * dx + dz * dz < 50 * 50;
        mesh.rotation.y = Math.atan2(dx, dz) + (lit.has(i) ? Math.PI / 3 : 0);
        if (
          lit.has(i) &&
          !Array.isArray(mesh.material) &&
          mesh.material instanceof T.MeshBasicMaterial
        )
          mesh.material.color.setRGB(0.44, 1.45, 1.8);
      });
      for (const b of batches) {
        if (!b.geometry.boundingSphere) b.geometry.computeBoundingSphere();
        const sphere = b.geometry.boundingSphere!;
        b.visible = Math.hypot(x - sphere.center.x, z - sphere.center.z) < 88 + sphere.radius;
      }
      people.forEach((p, i) => {
        const base = groups[i]!.position;
        groups[i]!.visible = Math.hypot(x - base.x, z - base.z) < 98;
        timers[i] = timers[i]! + dt;
        const target = done[i] || timers[i]! < 7 ? 1 : 0;
        levels[i] = T.MathUtils.lerp(levels[i]!, target, reduced ? 1 : Math.min(1, dt * 6));
        p.update(elapsed, x - base.x, z - base.z, target === 1);
      });
      if (levels[0]! > 0.95) path.visible = true;
      animate(levels[0]!, levels[1]!, levels[2]!, z - groups[1]!.position.z);
    },
  };
}
