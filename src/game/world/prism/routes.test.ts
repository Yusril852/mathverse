import { Scene } from "three";
import { expect, it } from "vitest";
import { factory } from "../factory";
import { createPlayer, updatePlayer } from "../../engine/player";
import { TouchInput } from "../../controls/touch";
import { findInteractable } from "../../interaction";
import { support, stops, roads, events, heights, spans, shortcut } from "./plan";
import { sites } from "@/learning/geometry/bank";
import { directions } from "../forge/plan";
const scene = new Scene(),
  w = factory(scene, true);
it("mempertahankan pengikat materi, gerbang dan jangkauan", () => {
  expect(w.spawn).toEqual({ x: 0, z: 78, rotY: Math.PI });
  expect(findInteractable(0, 78, w.interactables)).toBeNull();
  expect(w.interactables).toHaveLength(3 + events.length);
  const graph = spans.map(({ a, b, trail }) => ({ a, b, i: trail }));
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
it("menyusuri semua rute utama dan panorama dua arah tanpa melompat", () => {
  const touch = new TouchInput();
  for (const route of roads.slice(0, 6)) {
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
          if (!support([p.x + 90, p.z + 90])) throw Error("Celah menuju " + goal);
          w.prism!.land(p);
        }
        touch.end(1);
        expect(
          Math.hypot(x - 90 - p.x, z - 90 - p.z),
          "Tujuan " + goal + " dari " + [p.x + 90, p.z + 90],
        ).toBeLessThan(0.31);
        expect(w.prism!.land(p)).toBeCloseTo(heights.get(goal)!);
      }
    }
  }
});
it("mengembalikan pemain ke pijakan aman Gua Gema", () => {
  const s = spans.find((s) => s.jump)!;
  const p = createPlayer(s.a[0] - 90, s.a[1] - 90);
  w.prism!.land(p);
  const t = s.begin + (s.end - s.begin) / 4;
  p.x += t * s.ux;
  p.z += t * s.uz;
  const { x, z } = p;
  w.prism!.land(p);
  p.x += 2 * s.ux;
  p.z += 2 * s.uz;
  w.prism!.land(p);
  expect(p.x).toBeCloseTo(x);
  expect(p.z).toBeCloseTo(z);
});

it("menyambung pintasan Arka setelah eksperimen sudut", () => {
  const { a, b } = shortcut;
  const midpoint: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  expect(support(midpoint)).toBeNull();
  w.prism!.project("angle");
  w.update(1, 0, 0);
  expect(w.prism!.shortcutOpen).toBe(true);
  const p = createPlayer(midpoint[0] - 90, midpoint[1] - 90);
  expect(w.prism!.land(p)).toBeGreaterThan(2);
  expect(w.prism!.land(p)).toBeLessThan(4);
  for (const span of spans) expect(span.end).toBeGreaterThan(span.begin);
});
