import type { Scene } from "three";
import { dataSites } from "@/learning/statistics/bank";
import { sites } from "@/learning/geometry/bank";
import { stations } from "@/learning/algebra/mission";
import { buildGuardianOrb } from "../npc/orb";
import { variableFactory } from "./variableFactory";
import { StaticBatch } from "./batch";
import type { WorldData } from "./hubWorld";

export function factory(scene: Scene, geometry = false, statistics = false): WorldData {
  const b = new StaticBatch();
  const colliders: WorldData["colliders"] = [];
  const interactables: WorldData["interactables"] = [];
  const steel = "#283858",
    dark = geometry ? "#154754" : "#142038";
  const forge = !geometry && !statistics ? variableFactory(scene, colliders) : undefined;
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

  const guides = (statistics ? dataSites : geometry ? sites : stations).map(
    ({ name, npc, color }, i) => {
      const x = statistics ? (i - 1.5) * 11 : (i - 1) * 13,
        light = "!" + color;
      interactables.push({
        id: String(i),
        x,
        z: 2,
        range: 4,
        prompt: npc + " · " + name,
        action: { type: "guardian" },
      });

      if (forge && i === 0) return null;
      // Batasi alas lab pada tepi timur kanal. Titik interaksi tidak berubah.
      const bank = forge && i === 1;
      b.box(bank ? 7 : 11, 0.08, 15, steel, bank ? 2 : x, 0, -4);
      for (const sign of [-1, 1]) {
        if (!bank || sign > 0) b.box(0.16, 0.08, 16, light, x + sign * 3, 0.04, 0);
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
      } else if (geometry) {
        if (i === 0) {
          for (let j = 0; j < 9; j++) b.box(0.18, 0.2, 5, light, x, 0.16, -3, (j * Math.PI) / 9);
        }
        if (i === 1) {
          for (let j = 0; j < 4; j++) {
            const w = 5 - j;
            block(x, -6, w, 2 + j * 1.5, w, j % 2 ? color : steel);
          }
        }
        if (i === 2) {
          for (let j = 0; j < 9; j++)
            b.box(9 - j, 0.55, 3, j % 2 ? color : steel, x, j * 0.55 + 0.28, -6);
        }
        for (const side of [-1, 1])
          for (let j = 0; j < 5; j++)
            b.box(2 - j * 0.35, 0.5, 2 - j * 0.35, color, x + side * 4, 6.7 + j * 0.5, -7);
      } else if (i === 1) {
        for (const j of [-1, 0, 1]) {
          block(x + j * 2, -6, 1.5, 3 + j, 1.5, color);
          b.box(1.7, 0.4, 1.7, dark, x + j * 2, 3 + j, -6);
        }
      } else {
        for (let j = 0; j < 12; j++)
          b.box(5, 0.15, 0.7, j % 2 ? steel : color, x, 0.06, -1 - j * 0.8);
        for (const k of [-1, 1]) block(x + k * 2.7, -5, 0.3, 1.2, 9, color);
      }
      for (let j = 0; j < 9; j++) b.box(1, 0.04, 0.2, light, x * (1 - j / 9), 0.08, 3 + j * 0.8);
      const orb = buildGuardianOrb(x, 1);
      scene.add(orb.object);
      return orb;
    },
  );
  if (!forge) for (let j = -3; j <= 3; j++) block(j * 6, -17, 4, 6 + ((j * j) % 7), 5, steel);
  b.flush(scene);
  let t = 0;
  return {
    colliders,
    interactables,
    bound: 22,
    forge: forge?.controls,
    spawn: { x: statistics ? -5.5 : forge ? -8 : 0, z: 10, rotY: Math.PI },
    setQuality: (q) => guides.forEach((g) => g?.setQuality(q)),
    update(dt, x, z) {
      t += dt;
      forge?.update(dt, x, z);
      guides.forEach((g) => g?.update(dt, t, x, z));
    },
    onInteract: (id) => guides[Number(id)]?.greet(),
  };
}
