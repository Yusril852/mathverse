import { city } from "./forge/city";
import { sites, gate, discoveries, notes } from "./forge/plan";
import type { Scene } from "three";
import { coast } from "./coast/islands";
import { skylands } from "./prism/skylands";
import { stations } from "@/learning/algebra/mission";

import { variableFactory } from "./variableFactory";

import type { WorldData } from "./hubWorld";

export function factory(scene: Scene, geometry = false, statistics = false): WorldData {
  if (statistics) return coast(scene);
  if (geometry) return skylands(scene);
  const colliders: WorldData["colliders"] = [];
  const forge = variableFactory(scene, colliders),
    town = city(scene, colliders);
  const interactables: WorldData["interactables"] = stations.map(({ name, npc }, i) => ({
    id: String(i),
    x: sites[i]![0] - 90,
    z: sites[i]![1] - 90,
    range: 4,
    prompt: npc + " · " + name,
    action: { type: "guardian" },
  }));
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
  return {
    colliders,
    interactables,
    bound: Math.hypot(90, 90),
    forge: forge.controls,
    spawn: { x: gate[0] - 90, z: gate[1] - 90, rotY: Math.PI },
    setQuality() {
      if (scene.fog && "far" in scene.fog) scene.fog.far = 75;
    },
    update(dt, x, z) {
      town.update(x, z, dt);
      forge.update(dt, x, z);
    },
    onInteract(id) {
      town.activate(id);
    },
  };
}
