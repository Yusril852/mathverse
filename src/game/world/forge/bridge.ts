import * as T from "three";
import type { Collider } from "../../engine/collision";
import { kit, type Kit, ink, dark, iron, steel, ivory, copper, amber, gold, mint } from "./kit";

const teal = "#087e78",
  cyan = "#25ddff";
function engineer(scene: T.Scene) {
  const root = new T.Group();
  root.name = "Delta";
  root.position.set(10.1, 0, 0.46);
  scene.add(root);
  const b = kit();
  for (const s of [-1, 1]) {
    const x = s * 0.39;
    b.box(x, 0.22, 0.1, 0.7, 0.44, 0.98, ink);
    b.box(x, 0.1, 0.11, 0.74, 0.14, 1, steel);
    b.box(x, 0.54, 0, 0.43, 0.52, 0.49, iron);
    b.box(x, 0.6, 0.26, 0.34, 0.2, 0.09, gold);
    b.box(s * 0.53, 1.21, 0, 0.23, 0.91, 0.93, amber);
    b.box(s * 0.47, 1.31, 0.51, 0.16, 0.71, 0.07, ivory, -s * 0.26);
    b.box(s * 0.89, 1.56, 0, 0.6, 0.47, 0.84, amber, -s * 0.24);
    b.disc(s * 0.91, 1.56, 0.43, 0.22, 0.08, ink);
    b.disc(s * 0.91, 1.56, 0.49, 0.12, 0.06, gold);
    b.box(x, 0.55, 0.29, 0.39, 0.16, 0.08, steel);
  }
  b.box(0, 1.22, 0, 1.17, 1, 0.94, teal);
  b.box(0, 0.91, 0.01, 1.35, 0.23, 1, ink);
  b.box(0, 0.91, 0.54, 0.38, 0.26, 0.09, gold);
  b.box(0, 2.22, 0, 1.34, 0.97, 0.96, steel);
  b.box(0, 2.21, 0.49, 1.24, 0.76, 0.14, dark);
  for (const s of [-1, 1]) {
    b.box(s * 0.29, 2.26, 0.58, 0.26, 0.1, 0.07, mint, s * 0.32);
    b.disc(s * 0.7, 2.17, 0, 0.22, 0.57, ink);
  }
  b.box(0, 2.08, 0.58, 0.21, 0.065, 0.06, ivory);
  b.box(0, 2.81, 0, 1.42, 0.41, 1.12, amber);
  b.box(0, 3.02, 0, 0.26, 0.14, 1.05, gold);
  b.box(0, 2.61, 0.16, 1.65, 0.14, 1.56, gold);
  b.box(0, 2.82, 0.6, 0.46, 0.3, 0.14, ink);
  b.box(0, 2.82, 0.69, 0.32, 0.19, 0.05, ivory);
  b.box(-0.97, 1.24, 0.26, 0.32, 0.66, 0.48, iron);
  b.disc(-0.89, 1.12, 0.64, 0.39, 0.4, ink);
  b.disc(-0.89, 1.12, 0.86, 0.3, 0.1, amber);
  b.disc(-0.89, 1.12, 0.94, 0.14, 0.08, steel);
  b.box(0, 1.23, -0.5, 0.75, 0.58, 0.13, iron);
  for (const s of [-1, 1]) b.box(s * 0.27, 1.23, -0.578, 0.105, 0.37, 0.042, amber);
  b.finish(root, "delta-vest");
  const reel = kit();
  reel.box(0.5, 0, 0, 1, 0.13, 0.04, gold);
  for (let i = 1; i < 17; i++) reel.box(i / 17, 0.03, 0.03, 0.01, 0.07, 0.03, ink);
  const tape = reel.finish(root, "delta-tape", -0.82, 1.13, 0.98);
  const hand = kit();
  hand.box(0, 0, 0, 0.36, 0.35, 0.4, iron);
  hand.box(0, 0.18, 0.14, 0.23, 0.18, 0.26, ink);
  const grip = hand.finish(root, "delta-grip", 1, 1.13, 0.94);
  const mark = kit();
  mark.box(0, 0, 0, 0.68, 0.68, 0.11, gold, Math.PI / 4);
  mark.box(0, 0.08, 0.07, 0.1, 0.32, 0.04, dark);
  mark.box(0, -0.17, 0.07, 0.11, 0.1, 0.04, dark);
  const badge = mark.finish(root, "delta-marker", 0, 3.8, 0);
  return (t: number, x: number, z: number, done: boolean) => {
    root.rotation.y = Math.atan2(x - root.position.x, Math.max(2, z - root.position.z));
    grip.position.x = 0.93 + 0.26 * Math.sin(t * 2);
    tape.scale.x = grip.position.x + 0.82;
    badge.position.y = 3.8 + 0.1 * Math.sin(t * 2);
    badge.visible = !done;
  };
}

export function bridge(scene: T.Scene, k: Kit, walls: Collider[]) {
  const { box, beam, disc } = k;
  const face = engineer(scene);
  walls.push({ kind: "circle", x: 10.1, z: 0.46, r: 1, top: 3.2 });
  // 0.75 unit per meter. The underlying steel walkway stays passable during the test.
  box(15, 0.014, -7.375, 13, 0.04, 12.75, "#159cb4");
  for (let i = 0; i < 34; i++)
    box(
      16.1 + ((i * 17) % 23) * 0.21,
      0.04,
      -1.4 - ((i * 11) % 31) * 0.39,
      0.3 + (i % 4) * 0.25,
      0.012,
      0.08,
      i % 2 ? cyan : "#49bece",
    );
  box(13, 0.075, -7.375, 5.2, 0.09, 12.75, dark);
  box(13, 0.13, -1.75, 4.9, 0.06, 1.5, gold);
  // Receiving dock at the far abutment.
  box(13, 2.82, -14.12, 8.3, 5.64, 0.38, ink);
  box(13, 2.27, -13.89, 5.45, 4.54, 0.12, dark);
  for (let i = 0; i < 9; i++) box(13, 0.25 + i * 0.46, -13.81, 5.18, 0.41, 0.07, iron);
  for (const s of [-1, 1]) {
    box(13 + s * 3.14, 2.28, -13.78, 0.59, 4.56, 0.48, teal);
    box(13 + s * 3.14, 2.28, -13.5, 0.12, 3.6, 0.08, mint);
    box(13 + s * 1.23, 2, -13.72, 1.97, 0.24, 0.1, gold);
    for (const y of [1.65, 2.35]) beam(13, y + 0.48, 13 + s * 0.6, y - 0.03, -13.65, 0.17, ivory);
  }
  box(13, 5.58, -13.95, 8.7, 0.23, 0.78, copper);
  for (let j = -2; j <= 2; j++) box(13 + j * 0.84, 5, -13.88, 0.68, 0.31, 0.15, ivory);
  for (const x of [16, 18.5, 21]) {
    box(x, 0.51, -1.12, 0.23, 1, 0.23, ink);
    box(x, 1.1, -1.12, 0.37, 0.21, 0.37, gold);
    box(x, 1.34, -1.12, 0.26, 0.29, 0.26, "#fff9aa");
  }
  box(18.5, 0.85, -1.12, 5, 0.13, 0.13, gold);
  box(18.5, 0.43, -1.12, 5, 0.11, 0.11, steel);
  box(18.5, 0.1, -1.12, 6, 0.2, 0.38, iron);
  for (let j = 0; j < 6; j++) {
    box(21.23, 0.48, -2 - j * 2.28, 0.32, 0.94, 0.32, ink);
    box(21.23, 1, -2 - j * 2.28, 0.4, 0.17, 0.4, gold);
  }
  box(21.23, 0.86, -7.36, 0.14, 0.14, 12.7, gold);
  const panels = kit(),
    lights = kit();
  for (let i = 0; i < 5; i++) {
    const z = -2.5 - (i + 0.5) * 2.25;
    box(13, 0.13, z, 4.9, 0.06, 2.19, iron);
    panels.box(13, 0.161, z, 4.9, 0.018, 2.19, teal);
    for (const s of [-1, 1]) {
      box(13 + s * 2, 0.18, z, 0.16, 0.04, 1.95, ivory);
      box(13 + s * 0.44, 0.18, z, 0.97, 0.035, 0.18, steel, 0, -s * 0.52);
      lights.box(13 + s * 2.46, 1.16, z, 0.15, 0.09, 2.19, cyan);
    }
  }
  const deck = panels.finish(scene, "delta-panels"),
    rails = lights.finish(scene, "delta-rails");
  for (const s of [-1, 1]) {
    const x = 13 + s * 2.46;
    walls.push({
      kind: "box",
      minX: s < 0 ? 8.5 : 15.32,
      maxX: s < 0 ? 10.68 : 21.5,
      minZ: -13.75,
      maxZ: -1,
      top: 6,
    });
    box(x, 0.6, -7.37, 0.12, 0.13, 12.75, steel);
    box(x, 1.05, -7.37, 0.2, 0.16, 12.75, copper);
    for (let i = 0; i <= 6; i++) {
      const z = -1 - i * 2.1;
      box(x, 0.6, z, 0.23, 1.2, 0.23, ink);
      box(x, 1.29, z, 0.27, 0.23, 0.27, ivory);
      box(x, 1.45, z, 0.32, 0.1, 0.32, gold);
    }
    const edge = 13 + s * 4;
    box(edge, 3.18, -5, 0.91, 6.36, 1.22, ink);
    box(edge, 3.31, -4.35, 0.52, 5.9, 0.15, teal);
    box(edge, 3.12, -4.23, 0.13, 4.75, 0.1, mint);
    for (const y of [0.8, 5.9, 6.5]) box(edge, y, -5, 1.14, 0.32, 1.47, copper);
    box(edge, 6.87, -5, 0.55, 0.44, 0.57, ivory);
    beam(edge, 6.1, 13 + s * 2, 7.65, -5, 0.58, ink);
    beam(edge, 6.1, 13 + s * 2, 7.65, -4.67, 0.14, gold);
    for (const d of [-1, 1]) {
      const cable = new T.Vector3(x - edge, -4.62, d * 4);
      const g = new T.BoxGeometry(0.16, cable.length(), 0.16);
      g.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), cable.normalize()),
      );
      k.part(g, gold, (edge + x) / 2, 3.53, -5 + d * 2);
    }
  }
  box(13, 7.65, -5, 4.28, 0.6, 0.72, ink);
  box(13, 7.65, -4.6, 4.18, 0.14, 0.1, gold);
  box(13, 6.78, -5, 0.48, 1.42, 0.47, copper);
  disc(13, 6, -4.7, 0.62, 0.32, gold, 16);
  disc(13, 6, -4.45, 0.49, 0.21, teal, 16);
  for (const y of [5.88, 6.12]) box(13, y, -4.3, 0.55, 0.11, 0.09, ivory);
  const bar = kit();
  bar.box(0, 0, 0, 6.24, 0.23, 0.28, gold);
  const balance = bar.finish(scene, "delta-scale", 13, 6, -4.92);
  const pans = [-1, 1].map((s) => {
    const pan = kit();
    pan.disc(0, 0, 0, 0.21, 0.33, copper);
    for (const side of [-1, 1]) pan.beam(0, 0, side * 0.92, -1.87, 0, 0.062, gold);
    pan.box(0, -1.89, 0, 2, 0.16, 0.93, gold);
    pan.box(0, -2.04, 0, 1.53, 0.15, 0.75, copper);
    for (let i = 0; i < 3; i++)
      pan.box(
        i === 2 ? 0 : i * 0.53 - 0.265,
        i === 2 ? -1.06 : -1.56,
        0,
        0.49,
        0.48,
        0.49,
        s < 0 ? cyan : amber,
      );
    return pan.finish(scene, "delta-pan", 13 + s * 2.46, 6, -4.92);
  });
  let elapsed = Infinity;
  return {
    testRun() {
      elapsed = 0;
    },
    update(dt: number, t: number, x: number, z: number, count: number, reduced: boolean) {
      elapsed += dt;
      const done = count === 5;
      const n = done ? 5 : elapsed < 6 ? (reduced ? 5 : Math.min(5, Math.floor(elapsed * 4))) : 0;
      deck.geometry.setDrawRange(0, n * 36);
      rails.geometry.setDrawRange(0, n * 72);
      const angle = 0.15 * (1 - n / 5);
      balance.rotation.z = angle;
      pans.forEach((p, i) => {
        const d = (i ? 1 : -1) * 2.46;
        p.position.set(13 + d * Math.cos(angle), 6 + d * Math.sin(angle), -4.92);
      });
      face(t, x, z, done);
    },
  };
}
