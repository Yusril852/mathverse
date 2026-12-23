import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildHubWorld } from "@/game/world/hubWorld";
import {
  AREAS,
  areasAt,
  COLLECTIBLES,
  CRYSTAL_KIND,
  MAX_QUEST_XP,
  MAX_TOTAL_XP,
  NPC,
  QUEST_IDS,
  QUESTS,
} from ".";

describe("definisi misi", () => {
  it("id unik dan lengkap menurut skema spesifikasi", () => {
    expect(new Set(QUEST_IDS).size).toBe(QUESTS.length);
    for (const q of QUESTS) {
      for (const f of [q.questId, q.name, q.description, q.npc])
        expect(f.trim().length).toBeGreaterThan(2);
      expect(q.objectives.length).toBeGreaterThan(0);
      expect(q.questions).toEqual([]);
      expect([1, 2, 3]).toContain(q.difficulty);
      expect(q.completionCondition).toBe("all-objectives");
      for (const d of Object.values(q.dialog)) expect(d.trim().length).toBeGreaterThan(10);
    }
  });

  it("tujuan: id unik per misi, talk/visit/interact berjumlah 1, collect >= 1", () => {
    for (const q of QUESTS) {
      expect(new Set(q.objectives.map((o) => o.id)).size).toBe(q.objectives.length);
      for (const o of q.objectives) {
        expect(o.text.trim().length).toBeGreaterThan(3);
        if (o.type === "collect") expect(o.count).toBeGreaterThanOrEqual(1);
        else expect(o.count).toBe(1);
      }
    }
  });

  it("NPC pemberi dikenal dan acuan tujuan menunjuk benda, area, dan NPC yang ada di dunia", () => {
    const world = buildHubWorld(new THREE.Scene());
    const objects = new Set(world.interactables.map((i) => i.id));
    const npcs = new Set<string>(Object.values(NPC));
    const areas = new Set(AREAS.map((a) => a.id));
    for (const q of QUESTS) {
      expect(npcs.has(q.npc)).toBe(true);
      for (const o of q.objectives) {
        if (o.type === "talk") expect(npcs.has(o.target)).toBe(true);
        if (o.type === "interact") expect(objects.has(o.target)).toBe(true);
        if (o.type === "visit") expect(areas.has(o.target)).toBe(true);
        if (o.type === "collect") {
          expect(COLLECTIBLES.filter((c) => c.kind === o.target).length).toBeGreaterThanOrEqual(
            o.count,
          );
        }
      }
    }
    expect(objects.has(NPC.guardian) && objects.has(NPC.yusril)).toBe(true);
  });

  it("syarat buka menunjuk misi yang ada, tanpa siklus, dan misi pertama selalu terbuka", () => {
    const byId = new Map(QUESTS.map((q) => [q.questId, q]));
    expect(QUESTS.some((q) => q.unlockCondition.quests.length === 0)).toBe(true);
    for (const q of QUESTS) {
      const seen = new Set<string>();
      const walk = (id: string) => {
        expect(seen.has(id)).toBe(false);
        seen.add(id);
        const def = byId.get(id);
        expect(def).toBeDefined();
        def?.unlockCondition.quests.forEach(walk);
      };
      q.unlockCondition.quests.forEach(walk);
    }
  });

  it("reward valid: XP bulat >= 0, array tidak berisi duplikat, dan total sesuai konstanta", () => {
    for (const q of QUESTS) {
      expect(Number.isInteger(q.rewards.xp) && q.rewards.xp >= 0).toBe(true);
      for (const arr of [q.rewards.items, q.rewards.badges, q.rewards.unlockAreas]) {
        expect(new Set(arr).size).toBe(arr.length);
      }
    }
    expect(MAX_QUEST_XP).toBe(Math.max(...QUESTS.map((q) => q.rewards.xp)));
    expect(MAX_TOTAL_XP).toBe(QUESTS.reduce((s, q) => s + q.rewards.xp, 0));
  });

  it("tidak memuat email atau nomor telepon", () => {
    expect(JSON.stringify(QUESTS)).not.toMatch(/@|\b\d{8,}\b/);
  });
});

describe("area dan collectible", () => {
  const world = buildHubWorld(new THREE.Scene());

  it("area unik, di dalam dunia, dan areasAt benar", () => {
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
    for (const a of AREAS) expect(Math.hypot(a.x, a.z)).toBeLessThan(world.bound);
    expect(areasAt(0, 0)).toContain("plaza-utama");
    expect(areasAt(0, 20)).toContain("plaza-komunitas");
    expect(areasAt(0, 60)).toEqual([]);
  });

  it("Kristal Angka: id unik, nilai unik, di dalam dunia, tidak di dalam penghalang, jauh dari titik interaksi", () => {
    expect(new Set(COLLECTIBLES.map((c) => c.id)).size).toBe(COLLECTIBLES.length);
    expect(new Set(COLLECTIBLES.map((c) => c.value)).size).toBe(COLLECTIBLES.length);
    expect(COLLECTIBLES.every((c) => c.kind === CRYSTAL_KIND)).toBe(true);
    for (const c of COLLECTIBLES) {
      expect(Math.abs(c.x)).toBeLessThan(world.bound - 2);
      expect(Math.abs(c.z)).toBeLessThan(world.bound - 2);
      for (const col of world.colliders) {
        const d =
          col.kind === "box"
            ? Math.hypot(
                Math.max(col.minX - c.x, 0, c.x - col.maxX),
                Math.max(col.minZ - c.z, 0, c.z - col.maxZ),
              )
            : Math.hypot(c.x - col.x, c.z - col.z) - col.r;
        expect(d, `${c.id} terlalu dekat penghalang`).toBeGreaterThan(1.2);
      }
      for (const it of world.interactables) {
        expect(Math.hypot(c.x - it.x, c.z - it.z), `${c.id} dekat ${it.id}`).toBeGreaterThan(3);
      }
    }
  });
});
