import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { pushOut } from "@/game/engine/collision";
import { findInteractable } from "@/game/interaction";
import { buildHubWorld } from "./hubWorld";
import { gates } from "./nexus/plan";
import { createPlayer, updatePlayer } from "@/game/engine/player";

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
  it("Central Hub memiliki semua area yang disyaratkan Fase 6", () => {
    const ids = world.interactables.map((i) => i.id);
    for (const id of [
      "main-portal",
      "quest-board",
      "math-guardian",
      "community-plaza",
      "achievement-hall",
      "item-shop",
    ])
      expect(ids).toContain(id);
  });
  it.each(gates)("jalur dari spawn ke $name dapat dilalui tanpa lompat", (gate) => {
    const p = createPlayer(world.spawn.x, world.spawn.z);
    for (const [x, z] of gate.path.slice(1, -1)) {
      for (let step = 0; step < 260; step++) {
        const dx = x - p.x,
          dz = z - p.z;
        const distance = Math.hypot(dx, dz);
        if (distance < 0.19) break;
        updatePlayer(
          p,
          { moveX: dx / distance, moveZ: -dz / distance, sprint: false, jump: false },
          0,
          world.colliders,
          1 / 60,
          world.bound,
        );
      }
      expect(Math.hypot(x - p.x, z - p.z)).toBeLessThan(0.19);
    }
    expect(findInteractable(p.x, p.z, world.interactables)).toMatchObject({
      id: gate.id,
      action: { type: "info", place: gate.id },
    });
  });
  it("Toko Item aktif", () => {
    expect(world.interactables.find((i) => i.id === "item-shop")?.prompt).toBe("Buka Creator Shop");
    expect(
      world.interactables
        .filter((i) => i.id.startsWith("gate-"))
        .every((i) => !i.prompt.includes("segera hadir")),
    ).toBe(true);
    expect(world.interactables.find((i) => i.id === "achievement-hall")?.prompt).toBe(
      "Buka Aula Prestasi",
    );
  });
  it("semua objek interaksi dan spawn berada di dalam batas dunia", () => {
    for (const it of world.interactables) {
      expect(Math.abs(it.x)).toBeLessThan(world.bound);
      expect(Math.abs(it.z)).toBeLessThan(world.bound);
    }
  });
  it("tidak ada dua objek interaksi yang saling berimpit", () => {
    const l = world.interactables;
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++)
        expect(
          Math.hypot((l[i]?.x ?? 0) - (l[j]?.x ?? 0), (l[i]?.z ?? 0) - (l[j]?.z ?? 0)),
        ).toBeGreaterThan(3);
  });
  it("findInteractable memilih yang terdekat dan menolak yang jauh", () => {
    const crystal = world.interactables.find((i) => i.id === "crystal");
    expect(findInteractable(6, 6, world.interactables)?.id).toBe("crystal");
    expect(findInteractable(crystal ? crystal.x + 20 : 0, 20, world.interactables)).toBeNull();
  });
  it("tangga kotak dapat didaki: selisih tinggi antar anak tangga di bawah tinggi lompat", () => {
    const tops = world.colliders
      .filter(
        (c) =>
          c.kind === "box" && c.minX < -13.5 && c.maxX > -13.5 && c.minZ >= 19.7 && c.maxZ <= 28,
      )
      .map((c) => c.top)
      .sort((a, b) => a - b);
    expect(tops).toEqual([0.8, 1.6, 2.4]);
    for (let i = 1; i < tops.length; i++)
      expect((tops[i] ?? 0) - (tops[i - 1] ?? 0)).toBeLessThan(1.5);
  });
});
