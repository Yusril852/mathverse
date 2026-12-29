import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AREAS,
  COLLECTIBLES,
  MAX_QUEST_XP,
  MAX_TOTAL_XP,
  QUEST_IDS,
  QUESTS,
} from "@/content/quests";

const rules = readFileSync("pilot/firestore.rules", "utf8");

const body = (name: string) => {
  const m = rules.match(new RegExp(`function ${name}\\(\\) \\{\\s*return ([^;]+);`));
  if (!m?.[1]) throw new Error(`Fungsi ${name} tidak ada di firestore.rules`);
  return m[1];
};
const list = (name: string) => [...body(name).matchAll(/'([^']+)'/g)].map((m) => m[1]);

describe("firestore.rules sinkron dengan konten misi", () => {
  it("daftar id dan batas XP", () => {
    expect(list("QUEST_IDS")).toEqual(QUEST_IDS);
    expect(Number(body("MAX_QUEST_XP"))).toBe(MAX_QUEST_XP);
    expect(Number(body("MAX_TOTAL_XP"))).toBe(MAX_TOTAL_XP);
    expect(list("AREA_IDS")).toEqual(AREAS.map((a) => a.id));
    expect(list("CRYSTAL_IDS")).toEqual(COLLECTIBLES.map((c) => c.id));
  });

  it("tiap tujuan misi punya batas hitungan yang sama", () => {
    for (const o of QUESTS.flatMap((q) => q.objectives)) {
      expect(rules).toContain(`isCount(a.objectives, '${o.id}', ${o.count})`);
    }
  });

  it("belum ada reward selain XP (bila ditambah, rules harus ikut diubah)", () => {
    for (const q of QUESTS) {
      expect([...q.rewards.items, ...q.rewards.badges, ...q.rewards.unlockAreas]).toEqual([]);
    }
  });
});
