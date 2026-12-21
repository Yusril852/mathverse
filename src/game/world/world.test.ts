import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { pushOut } from "@/game/engine/collision";
import { findInteractable } from "@/game/interaction";
import { buildHubWorld } from "./hubWorld";

describe("buildHubWorld", () => {
  const world = buildHubWorld(new THREE.Scene());
  it("titik spawn bebas dari collider", () => {
    const f = { x: world.spawn.x, y: 0, z: world.spawn.z, r: 0.5 };
    pushOut(f, world.colliders);
    expect(f.x).toBeCloseTo(world.spawn.x, 6);
    expect(f.z).toBeCloseTo(world.spawn.z, 6);
  });
  it("memiliki tiga gerbang, kristal, dan id interaksi unik", () => {
    const ids = world.interactables.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((i) => i.startsWith("gate-"))).toHaveLength(3);
    expect(ids).toContain("crystal");
  });
  it("setiap objek interaksi berada di luar collider dan bisa dijangkau dari titik bebas", () => {
    for (const it of world.interactables) {
      if (it.id === "crystal") continue;
      const f = { x: it.x, y: 0, z: it.z, r: 0.5 };
      pushOut(f, world.colliders);
      expect(Math.hypot(f.x - it.x, f.z - it.z)).toBeLessThan(0.01);
    }
  });
  it("findInteractable memilih yang terdekat dan menolak yang jauh", () => {
    const crystal = world.interactables.find((i) => i.id === "crystal");
    expect(findInteractable(6, 6, world.interactables)?.id).toBe("crystal");
    expect(findInteractable(crystal ? crystal.x + 20 : 0, 20, world.interactables)).toBeNull();
  });
  it("tangga kotak dapat didaki: selisih tinggi antar anak tangga di bawah tinggi lompat", () => {
    const tops = world.colliders
      .filter((c) => c.kind === "box" && c.minX < -6.5 && c.maxX > -9.5)
      .map((c) => c.top)
      .sort((a, b) => a - b);
    expect(tops).toEqual([0.8, 1.6, 2.4]);
    for (let i = 1; i < tops.length; i++)
      expect((tops[i] ?? 0) - (tops[i - 1] ?? 0)).toBeLessThan(1.5);
  });
});
