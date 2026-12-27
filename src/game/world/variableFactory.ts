import { bridge } from "./forge/bridge";
import { laboratory } from "./forge/laboratory";
import * as T from "three";
import type { Collider } from "../engine/collision";
import { district } from "./forge/district";
import { sites, heightAt } from "./forge/plan";
import { kit, iron, steel, ink, mint } from "./forge/kit";
import { technician } from "./forge/vara";
import { cargo, workshop } from "./forge/workshop";

export interface ForgeControls {
  setProgress: (counts: readonly number[] | null) => void;
  testRun: (station?: "unsur" | "operasi" | "model") => void;
}
export function variableFactory(world: T.Scene, collision: Collider[]) {
  // Preserve each prefab's original coordinates, including arm pivots and NPC look targets.
  function place(x: number, z: number, origin: number) {
    const local = new T.Scene();
    local.position.set(x - 90 - origin, heightAt(x, z), z - 90 - 2);
    world.add(local);
    return local;
  }
  const scene = place(...sites[0]!, -13),
    labScene = place(...sites[1]!, 0),
    bridgeScene = place(...sites[2]!, 13);
  const core = new T.Scene();
  core.rotation.y = Math.PI;
  core.position.set(-5.46, heightAt(90, 102), -2);
  world.add(core);
  const walls: Collider[] = [],
    glass: Collider[] = [],
    canal: Collider[] = [];
  function translate(parent: T.Scene, list: Collider[]) {
    const { x, z } = parent.position;
    for (const c of list)
      collision.push(
        c.kind === "box"
          ? { ...c, minX: c.minX + x, maxX: c.maxX + x, minZ: c.minZ + z, maxZ: c.maxZ + z }
          : { ...c, x: c.x + x, z: c.z + z },
      );
  }
  const k = kit();

  const reactor = district(core, k);
  k.finish(core, "central-reactor");
  workshop(k);
  k.finish(scene, "factory-hall");
  const lab = laboratory(labScene, k, glass);
  k.finish(labScene, "lab-hall");
  const delta = bridge(bridgeScene, k, canal);
  k.finish(bridgeScene, "bridge-hall");

  function block(x: number, z: number, w: number, d: number, top: number) {
    walls.push({
      kind: "box",
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      top,
    });
  }
  block(-13, -6, 5, 2, 3);
  block(-14, -7.54, 10.3, 1.66, 10);
  block(-19, -3.52, 0.4, 7, 7);
  block(-17, -4.6, 2.5, 1.1, 5);
  block(-15.75, -1.87, 4.85, 1.92, 5);
  block(-10.67, -1.53, 2, 1.16, 2);
  for (const x of [-18.9, -9.23]) block(x, -0.36, 0.62, 0.76, 7);
  for (const z of [5, 10]) block(-18, z, 2.65, 2.6, 5);
  block(-7, -6, 2.65, 2.6, 5);

  walls.push({ kind: "circle", x: -13, z: 1, r: 0.63, top: 3 });
  translate(scene, walls);
  translate(labScene, glass);
  translate(bridgeScene, canal);
  const robot = technician(scene);
  const crate = cargo(scene, "x");
  cargo(scene, "y");
  const arm = kit();
  arm.box(0, 0.49, 0, 0.16, 1.24, 0.16, steel);
  arm.box(0, 0, 0, 0.64, 0.24, 0.34, ink);
  for (const s of [-1, 1]) {
    arm.beam(s * 0.24, 0, s * 0.58, -0.32, 0, 0.16, steel);
    arm.box(s * 0.58, -0.42, 0, 0.15, 0.26, 0.2, iron);
  }
  const claw = arm.finish(scene, "forge-claw", -16.44, 2.46, -1.8);
  const indicator = kit();
  for (let i = 0; i < 5; i++) indicator.box(0.3 * i, 0, 0, 0.19, 0.13, 0.05, mint);
  const lamps = indicator.finish(scene, "mastery-lights", -11.27, 0.8, -0.902);
  const signal = kit();
  for (let i = 0; i < 3; i++) signal.box(-11 - i * 3, 4.61, -2, 1.21, 0.24, 0.575, "#fff9cf");
  const lanterns = signal.finish(scene, "warning-lights");
  const sensor = kit();
  sensor.box(0, 0, 0, 0.29, 0.35, 0.29, "#ffffff");
  const beacon = sensor.finish(scene, "forge-beacon", -17.8, 2.37, -1.76);
  const check = kit();
  check.beam(-0.24, 0, -0.07, -0.16, 0, 0.1, mint);
  check.beam(-0.07, -0.16, 0.25, 0.23, 0, 0.1, mint);
  const ok = check.finish(scene, "forge-check", -10.67, 2.27, -1.52);
  // Setelah lolos uji, keempat slot memperlihatkan ekspresi yang baru dirakit.
  const formula = kit();
  const pixelRows = [
    "101000000111",
    "101101010001",
    "111010111010",
    "001101010010",
    "001000000010",
  ];
  pixelRows.forEach((row, r) => {
    for (let j = 0; j < 12; j++)
      if (row[j] === "1")
        formula.box(
          -11.18 + 0.34 * Math.floor(j / 3) + ((j % 3) - 1) * 0.066,
          1.55 + (2 - r) * 0.055,
          -1.39,
          0.067,
          0.056,
          0.04,
          ink,
        );
  });
  const tokens = formula.finish(scene, "test-tokens");
  const bot = kit();
  bot.box(0, 0.1, 0, 0.51, 0.2, 0.44, ink);
  bot.box(0, 0.32, 0, 0.58, 0.35, 0.47, steel);
  bot.box(0, 0.33, 0.24, 0.42, 0.18, 0.06, ink);
  for (const side of [-1, 1]) bot.box(side * 0.1, 0.33, 0.28, 0.062, 0.084, 0.04, mint);
  bot.box(0, 0.52, 0, 0.17, 0.12, 0.19, "#ffab15");
  const helper = bot.finish(scene, "parts-runner", -11, 0.02, -3.47);
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let counts: readonly number[] | null = null;
  let elapsed = 0,
    cycle = Infinity,
    acknowledgement = 0;
  const controls: ForgeControls = {
    setProgress(value) {
      counts = value;
      lamps.geometry.setDrawRange(0, (counts?.[0] ?? 0) * 36);
      lamps.visible = !!counts?.[0];
    },
    testRun(station = "unsur") {
      if (station === "operasi") return lab.testRun();
      if (station === "model") return delta.testRun();
      cycle = 0;
      acknowledgement = 3.6;
    },
  };
  controls.setProgress(null);
  return {
    controls,
    update(dt: number, px: number, pz: number) {
      elapsed += dt;
      cycle += dt;
      acknowledgement = Math.max(0, acknowledgement - dt);
      const t = reduced ? 0 : elapsed;
      lanterns.geometry.setDrawRange(
        0,
        36 * (reduced ? 3 : Math.min(3, 1 + Math.floor(elapsed * 2))),
      );
      helper.position.x = -11.61 + 0.94 * Math.cos(t * 0.8);
      const repaired = counts?.[0] === 5;
      let stage = 0;
      if (cycle < 2.4) stage = cycle;
      else if (repaired) stage = (Number.isFinite(cycle) ? cycle - 2.4 : elapsed) % 2.4;
      const lifted =
        T.MathUtils.smoothstep(stage, 0, 0.4) - T.MathUtils.smoothstep(stage, 1.9, 2.4);
      const slide = T.MathUtils.smoothstep(stage, 0.4, 1.6);
      const refill = T.MathUtils.smoothstep(stage, 1.6, 1.95);
      // Masuk ke sensor, lalu suku cadang berikutnya naik dari baki.
      claw.position.y = 2.46 + (reduced ? 0 : lifted * 0.7);
      crate.position.x = -16.44 + (reduced ? 0 : -slide * 1.31 * (1 - refill));
      crate.scale.setScalar(
        reduced
          ? 1
          : 1 -
              T.MathUtils.smoothstep(stage, 1.28, 1.6) +
              T.MathUtils.smoothstep(stage, 1.95, 2.28),
      );
      ok.visible = repaired || acknowledgement > 0;
      tokens.visible = ok.visible;
      beacon.material.color.set(ok.visible ? 0x34ff98 : counts ? 0xffca39 : 0xdddddd);
      beacon.material.color.multiplyScalar(ok.visible ? 2 : 1 + 0.25 * Math.sin(t * 4));
      for (const group of [scene, labScene, bridgeScene])
        group.visible = Math.hypot(px - group.position.x, pz - group.position.z) < 66;
      reactor(t, counts);
      delta.update(
        dt,
        t,
        px - bridgeScene.position.x,
        pz - bridgeScene.position.z,
        counts?.[2] ?? 0,
        reduced,
      );
      lab.update(
        dt,
        t,
        px - labScene.position.x,
        pz - labScene.position.z,
        counts?.[1] ?? 0,
        reduced,
      );
      robot(reduced ? 1 : dt, t, px - scene.position.x, pz - scene.position.z, ok.visible);
    },
  };
}
