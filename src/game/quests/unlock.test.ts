import { describe, expect, it } from "vitest";
import { NPC, QUESTS } from "@/content/quests";
import { acceptQuest, applyEvent, createProgress, questStatus, turnInQuest } from "./engine";
import type { PlayerProgress, QuestDef } from "./types";

const statuses = (p: PlayerProgress) => QUESTS.map((q) => questStatus(p, q));

/** Menuntaskan satu misi lewat mesin: ambil, penuhi semua tujuan, serahkan. */
function finish(p: PlayerProgress, def: QuestDef, defs: readonly QuestDef[] = QUESTS) {
  let next = acceptQuest(p, def.questId, def.npc, 1, defs).progress;
  for (const o of def.objectives) {
    for (let i = 0; i < o.count; i++) {
      const event =
        o.type === "collect"
          ? { type: o.type, target: o.target, id: `${o.id}-${i}` }
          : { type: o.type, target: o.target };
      next = applyEvent(next, event, defs).progress;
    }
  }
  return turnInQuest(next, def.questId, def.npc, 2, defs).progress;
}

describe("unlock berbasis data", () => {
  it("misi terbuka satu per satu sesuai syarat, tanpa membuka area apa pun", () => {
    let p = createProgress();
    expect(statuses(p)).toEqual(["available", "locked", "locked"]);
    for (const [i, def] of QUESTS.entries()) {
      p = finish(p, def);
      const next = QUESTS[i + 1];
      if (next) expect(questStatus(p, next)).toBe("available");
    }
    expect(statuses(p)).toEqual(["completed", "completed", "completed"]);
    // Gerbang kerajaan, Aula Prestasi, dan Toko Item belum punya syarat buka sampai fasenya dikerjakan.
    expect(p.unlockedAreas).toEqual([]);
  });

  it("syarat area dan reward area bekerja hanya dari definisi misi", () => {
    const [base] = QUESTS;
    if (!base) throw new Error("tidak ada misi");
    const opener: QuestDef = {
      ...base,
      questId: "uji-pembuka",
      rewards: { ...base.rewards, unlockAreas: ["area-uji"] },
    };
    const gated: QuestDef = {
      ...base,
      questId: "uji-lanjutan",
      npc: NPC.guardian,
      unlockCondition: { quests: [], areas: ["area-uji"] },
    };
    const defs = [opener, gated];
    let p = createProgress();
    expect(questStatus(p, gated)).toBe("locked");
    p = finish(p, opener, defs);
    expect(p.unlockedAreas).toEqual(["area-uji"]);
    expect(questStatus(p, gated)).toBe("available");
  });
});
