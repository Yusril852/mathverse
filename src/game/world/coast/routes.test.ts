import { Scene } from "three";
import { expect, it } from "vitest";
import { factory } from "../factory";
import { createPlayer, updatePlayer } from "../../engine/player";
import { TouchInput } from "../../controls/touch";
import { findInteractable } from "../../interaction";
import { surface, stops, roads, notes, heights, spans, tally } from "./plan";
import { dataSites as sites } from "@/learning/statistics/bank";
import { directions } from "../forge/plan";
const scene = new Scene(),
  w = factory(scene, false, true);
it("mempertahankan pengikat materi, gerbang dan jangkauan", () => {
  expect(w.spawn).toEqual({ x: -1, z: 77, rotY: Math.PI });
  expect(findInteractable(-1, 77, w.interactables)).toBeNull();
  expect(w.interactables).toHaveLength(4 + notes.length);
  const graph = spans;
  sites.forEach((s, i) => {
    const pt = stops[i + 1]!;
    expect(scene.getObjectByName(s.npc)).toBeDefined();
    expect(findInteractable(pt[0] - 90, pt[1] - 90, w.interactables)).toMatchObject({
      id: String(i),
      range: 4,
      action: { type: "guardian" },
      prompt: s.npc + " · " + s.name,
    });
    for (const other of stops.slice(i + 2)) {
      const seconds = directions(pt, other, graph).remaining / 5;
      expect(seconds).toBeGreaterThan(45);
      expect(seconds).toBeLessThan(75);
    }
  });
});
it("menyusuri semua rute utama dan survei dua arah tanpa melompat", () => {
  const touch = new TouchInput();
  for (const route of roads) {
    for (const path of [route, [...route].reverse()]) {
      const p = createPlayer(path[0]![0] - 90, path[0]![1] - 90);
      for (const goal of path.slice(1)) {
        const [x, z] = goal;
        touch.startStick(1, 100, 100);
        for (let i = 0; i < 600; i++) {
          const dx = x - 90 - p.x,
            dz = z - 90 - p.z,
            dist = Math.hypot(dx, dz);
          if (dist < 0.31) break;
          touch.move(1, 100 + (dx / dist) * 75, 100 + (dz / dist) * 75);
          updatePlayer(p, { ...touch.read(), jump: false }, 0, w.colliders, 1 / 30, w.bound);
          if (!surface([p.x + 90, p.z + 90])) throw Error("Celah menuju " + goal);
          w.coast!.land(p);
        }
        touch.end(1);
        expect(
          Math.hypot(x - 90 - p.x, z - 90 - p.z),
          "Tujuan " + goal + " dari " + [p.x + 90, p.z + 90],
        ).toBeLessThan(0.31);
        expect(w.coast!.land(p)).toBeCloseTo(heights.get(goal)!);
      }
    }
  }
});

it("menghitung kartu unik dan mengembalikan pemain ke dermaga bila jatuh", () => {
  const cards = new Set(notes.map((_, i) => "coast-" + i));
  cards.add("coast-1");
  expect(tally(cards)).toEqual([2, 3, 5]);
  const p = createPlayer(-1, 77);
  w.coast!.land(p);
  p.x = -89;
  p.z = 89;
  expect(w.coast!.land(p)).toBe(0);
  expect([p.x, p.z]).toEqual([-1, 77]);
  for (const s of spans) expect(s.end).toBeGreaterThan(s.start);
});
