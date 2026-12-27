import { city } from "./forge/city";
import { sites, gate, discoveries, notes } from "./forge/plan";
import type { Scene } from "three";
import { dataSites } from "@/learning/statistics/bank";
import { skylands } from "./prism/skylands";
import { stations } from "@/learning/algebra/mission";
import { buildGuardianOrb } from "../npc/orb";
import { variableFactory } from "./variableFactory";
import { StaticBatch } from "./batch";
import type { WorldData } from "./hubWorld";

export function factory(scene: Scene, geometry = false, statistics = false): WorldData {
  if (geometry && !statistics) return skylands(scene);
  const b = new StaticBatch();
  const colliders: WorldData["colliders"] = [];
  const interactables: WorldData["interactables"] = [];
  const steel = "#283858",
    dark = geometry ? "#154754" : "#142038";
  const forge = !geometry && !statistics ? variableFactory(scene, colliders) : undefined;
  const town = forge ? city(scene, colliders) : undefined;
  if (!forge) {
    b.box(48, 1, 48, dark, 0, -0.5, 0);
    for (let i = -22; i <= 22; i += 2) {
      b.box(46, 0.02, 0.04, steel, 0, 0, i);
      b.box(0.04, 0.02, 46, steel, i, 0, 0);
    }
  }
  const block = (x: number, z: number, w: number, h: number, d: number, c: string) => {
    b.box(w, h, d, c, x, h / 2, z);
    colliders.push({
      kind: "box",
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      top: h,
    });
  };

  const guides = (statistics ? dataSites : stations).map(({ name, npc, color }, i) => {
    const x = statistics ? (i - 1.5) * 11 : sites[i]![0] - 90,
      light = "!" + color;
    interactables.push({
      id: String(i),
      x,
      z: statistics ? 2 : sites[i]![1] - 90,
      range: 4,
      prompt: npc + " · " + name,
      action: { type: "guardian" },
    });

    if (forge) return null;
    b.box(11, 0.08, 15, steel, x, 0, -4);
    for (const sign of [-1, 1]) {
      b.box(0.16, 0.08, 16, light, x + sign * 3, 0.04, 0);
      block(x + sign * 4, -7, 1.3, 6, 1.3, steel);
      for (let j = 0; j < 4; j++) b.box(1.5, 0.22, 1.5, light, x + sign * 4, 1 + j * 1.4, -7);
    }
    b.box(9, 1, 1.5, color, x, 6, -7);
    for (let j = 0; j <= i; j++) b.box(0.5, 0.5, 0.2, "!#ffffff", x + j - i / 2, 6, -6.18);
    if (statistics) {
      for (let j = 0; j < 5; j++)
        block(x + (j - 2) * 1.15, -5, 1, 1 + ((j * 3 + i * 2) % 5), 2, color);
      if (i === 2)
        for (let j = 0; j < 8; j++) b.box(0.35, 0.2, 2.8, light, x, 0.12, -1, (j * Math.PI) / 8);
    }
    for (let j = 0; j < 9; j++) b.box(1, 0.04, 0.2, light, x * (1 - j / 9), 0.08, 3 + j * 0.8);
    const orb = buildGuardianOrb(x, 1);
    scene.add(orb.object);
    return orb;
  });
  if (!forge) for (let j = -3; j <= 3; j++) block(j * 6, -17, 4, 6 + ((j * j) % 7), 5, steel);
  if (town)
    discoveries.forEach(([x, z], i) => {
      const [name, text] = notes[i]!;
      interactables.push({
        id: "inspect-" + i,
        x: x - 90,
        z: z - 90,
        range: 4,
        prompt: name,
        action: { type: "message", text },
      });
      colliders.push({ kind: "circle", x: x - 90, z: z - 90, r: 0.63, top: 2.5 });
    });
  b.flush(scene);
  let t = 0;
  return {
    colliders,
    interactables,
    bound: forge ? Math.hypot(90, 90) : 22,
    forge: forge?.controls,
    spawn: { x: forge ? gate[0] - 90 : -5.5, z: forge ? gate[1] - 90 : 10, rotY: Math.PI },
    setQuality: (q) => {
      if (town && scene.fog && "far" in scene.fog) scene.fog.far = 75;
      guides.forEach((g) => g?.setQuality(q));
    },
    update(dt, x, z) {
      t += dt;
      town?.update(x, z, dt);
      forge?.update(dt, x, z);
      guides.forEach((g) => g?.update(dt, t, x, z));
    },
    onInteract: (id) => {
      town?.activate(id);
      guides[Number(id)]?.greet();
    },
  };
}
