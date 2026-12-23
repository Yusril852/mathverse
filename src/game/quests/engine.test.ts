import { describe, expect, it } from "vitest";
import { NPC, QUESTS } from "@/content/quests";
import {
  acceptQuest,
  applyEvent,
  availableQuests,
  createProgress,
  describeObjectives,
  MAX_ACTIVE_QUESTS,
  questStatus,
  turnInQuest,
} from "./engine";
import type { GameEvent, PlayerProgress, QuestDef } from "./types";

const [Q1, Q2, Q3] = QUESTS as [QuestDef, QuestDef, QuestDef];
const G = NPC.guardian;
const accept = (p: PlayerProgress, q: QuestDef, npc: string = q.npc) =>
  acceptQuest(p, q.questId, npc, 1000);
const feed = (p: PlayerProgress, ...evs: GameEvent[]) =>
  evs.reduce((cur, e) => applyEvent(cur, e).progress, p);

/** Menyelesaikan satu misi dari awal sampai diserahkan. */
function finish(p: PlayerProgress, def: QuestDef): PlayerProgress {
  let cur = accept(p, def).progress;
  for (const o of def.objectives) {
    for (let i = 0; i < o.count; i++) {
      const ev: GameEvent =
        o.type === "collect"
          ? { type: "collect", target: o.target, id: `${o.id}-${i}` }
          : { type: o.type, target: o.target };
      cur = applyEvent(cur, ev).progress;
    }
  }
  return turnInQuest(cur, def.questId, def.npc, 2000).progress;
}

describe("status dan syarat buka", () => {
  it("awalnya hanya misi pertama yang tersedia, lainnya terkunci", () => {
    const p = createProgress();
    expect(questStatus(p, Q1)).toBe("available");
    expect(questStatus(p, Q2)).toBe("locked");
    expect(questStatus(p, Q3)).toBe("locked");
    expect(availableQuests(p).map((q) => q.questId)).toEqual([Q1.questId]);
  });

  it("menyelesaikan misi membuka misi berikutnya secara berantai", () => {
    let p = finish(createProgress(), Q1);
    expect(questStatus(p, Q1)).toBe("completed");
    expect(questStatus(p, Q2)).toBe("available");
    expect(questStatus(p, Q3)).toBe("locked");
    p = finish(p, Q2);
    expect(questStatus(p, Q3)).toBe("available");
    p = finish(p, Q3);
    expect(availableQuests(p)).toEqual([]);
  });

  it("availableQuests dapat disaring per NPC", () => {
    expect(availableQuests(createProgress(), "npc-lain")).toEqual([]);
    expect(availableQuests(createProgress(), G)).toHaveLength(1);
  });
});

describe("menerima misi", () => {
  it("hanya dari NPC pemberi dan hanya bila tersedia", () => {
    const p = createProgress();
    expect(accept(p, Q1, NPC.yusril)).toMatchObject({ ok: false, reason: "wrong-npc" });
    expect(accept(p, Q2)).toMatchObject({ ok: false, reason: "not-available" });
    expect(acceptQuest(p, "tidak-ada", G, 1)).toMatchObject({ ok: false, reason: "unknown-quest" });
    const r = accept(p, Q1);
    expect(r.ok).toBe(true);
    expect(r.events).toEqual([{ type: "accepted", questId: Q1.questId }]);
    expect(questStatus(r.progress, Q1)).toBe("active");
    expect(accept(r.progress, Q1)).toMatchObject({ ok: false, reason: "not-available" });
  });

  it("tidak mengubah progres lama (immutable)", () => {
    const p = createProgress();
    accept(p, Q1);
    expect(p.active).toEqual({});
  });

  it("membatasi jumlah misi aktif", () => {
    const defs = Array.from({ length: MAX_ACTIVE_QUESTS + 1 }, (_, i): QuestDef => ({
      ...Q1,
      questId: `q${i}`,
    }));
    let p = createProgress();
    for (let i = 0; i < MAX_ACTIVE_QUESTS; i++) p = acceptQuest(p, `q${i}`, G, 1, defs).progress;
    expect(acceptQuest(p, `q${MAX_ACTIVE_QUESTS}`, G, 1, defs)).toMatchObject({
      ok: false,
      reason: "too-many-active",
    });
  });
});

describe("progres tujuan", () => {
  it("kejadian sebelum misi diambil tidak dihitung", () => {
    const p = feed(createProgress(), { type: "talk", target: NPC.yusril });
    const a = accept(p, Q1).progress;
    expect(describeObjectives(a, Q1).every((r) => r.count === 0)).toBe(true);
  });

  it("tujuan talk dan interact dihitung sekali dan tidak bergantung urutan", () => {
    let p = accept(createProgress(), Q1).progress;
    const first = applyEvent(p, { type: "interact", target: "quest-board" });
    expect(first.events).toEqual([
      {
        type: "objective",
        questId: Q1.questId,
        objectiveId: "baca-papan",
        count: 1,
        of: 1,
        done: true,
      },
    ]);
    p = first.progress;
    expect(applyEvent(p, { type: "interact", target: "quest-board" }).events).toEqual([]);
    const last = applyEvent(p, { type: "talk", target: NPC.yusril });
    expect(last.events.map((e) => e.type)).toEqual(["objective", "ready"]);
    expect(questStatus(last.progress, Q1)).toBe("ready");
  });

  it("kejadian yang tidak cocok tidak mengubah apa pun dan mengembalikan objek yang sama", () => {
    const p = accept(createProgress(), Q1).progress;
    const r = applyEvent(p, { type: "visit", target: "plaza-komunitas" });
    expect(r.events).toEqual([]);
    expect(r.progress).toBe(p);
  });

  it("collect menghitung id berbeda dan mengabaikan id yang sama", () => {
    let p = finish(finish(createProgress(), Q1), Q2);
    p = accept(p, Q3).progress;
    const ev = (id: string): GameEvent => ({ type: "collect", target: "kristal-angka", id });
    p = feed(p, ev("kristal-angka-1"), ev("kristal-angka-1"), ev("kristal-angka-2"));
    expect(describeObjectives(p, Q3)[0]?.count).toBe(2);
    p = feed(p, ev("kristal-angka-3"), ev("kristal-angka-4"));
    expect(questStatus(p, Q3)).toBe("active");
    const last = applyEvent(p, ev("kristal-angka-5"));
    expect(last.events.map((e) => e.type)).toEqual(["objective", "ready"]);
    expect(applyEvent(last.progress, ev("kristal-angka-6")).events).toEqual([]);
  });

  it("collect dengan jenis lain tidak dihitung", () => {
    let p = finish(finish(createProgress(), Q1), Q2);
    p = accept(p, Q3).progress;
    expect(applyEvent(p, { type: "collect", target: "jenis-lain", id: "x" }).events).toEqual([]);
  });

  it("satu kejadian dapat memajukan beberapa misi aktif sekaligus", () => {
    const defs: QuestDef[] = [Q1, { ...Q1, questId: "kembar" }];
    let p = acceptQuest(createProgress(), Q1.questId, G, 1, defs).progress;
    p = acceptQuest(p, "kembar", G, 1, defs).progress;
    const r = applyEvent(p, { type: "talk", target: NPC.yusril }, defs);
    expect(r.events.filter((e) => e.type === "objective")).toHaveLength(2);
  });
});

describe("menyerahkan misi dan reward", () => {
  const ready = () => {
    let p = accept(createProgress(), Q1).progress;
    p = feed(p, { type: "talk", target: NPC.yusril }, { type: "interact", target: "quest-board" });
    return p;
  };

  it("tidak bisa diserahkan sebelum lengkap atau ke NPC yang salah", () => {
    const p = accept(createProgress(), Q1).progress;
    expect(turnInQuest(p, Q1.questId, G, 5)).toMatchObject({ ok: false, reason: "not-ready" });
    expect(turnInQuest(ready(), Q1.questId, NPC.yusril, 5)).toMatchObject({
      ok: false,
      reason: "wrong-npc",
    });
    expect(turnInQuest(createProgress(), Q1.questId, G, 5)).toMatchObject({
      ok: false,
      reason: "not-ready",
    });
  });

  it("mencatat reward sekali dan memindahkan misi ke selesai", () => {
    const r = turnInQuest(ready(), Q1.questId, G, 5000);
    expect(r.ok).toBe(true);
    expect(r.events).toEqual([{ type: "completed", questId: Q1.questId, rewards: Q1.rewards }]);
    expect(r.progress.completed[Q1.questId]).toBe(5000);
    expect(r.progress.active).toEqual({});
    expect(r.progress.rewards.xp).toEqual({
      total: Q1.rewards.xp,
      bySource: { quest: Q1.rewards.xp },
    });
    const again = turnInQuest(r.progress, Q1.questId, G, 6000);
    expect(again).toMatchObject({ ok: false, reason: "not-ready" });
    expect(applyEvent(r.progress, { type: "talk", target: NPC.yusril }).progress).toBe(r.progress);
  });

  it("total XP seluruh misi sama dengan jumlah definisi, tanpa duplikat", () => {
    let p = createProgress();
    for (const q of QUESTS) p = finish(p, q);
    expect(p.rewards.xp.total).toBe(QUESTS.reduce((s, q) => s + q.rewards.xp, 0));
    expect(Object.keys(p.completed)).toHaveLength(QUESTS.length);
  });

  it("reward item, lencana, dan area dari definisi ikut tercatat tanpa duplikat", () => {
    const rich: QuestDef = {
      ...Q1,
      questId: "kaya",
      rewards: { xp: 5, items: ["topi"], badges: ["b1"], unlockAreas: ["area-x"] },
    };
    const twin: QuestDef = { ...rich, questId: "kembar" };
    const defs = [rich, twin];
    let p = createProgress();
    for (const d of defs) {
      p = acceptQuest(p, d.questId, G, 1, defs).progress;
      p = applyEvent(p, { type: "talk", target: NPC.yusril }, defs).progress;
      p = applyEvent(p, { type: "interact", target: "quest-board" }, defs).progress;
      p = turnInQuest(p, d.questId, G, 2, defs).progress;
    }
    expect(p.rewards.items).toEqual(["topi"]);
    expect(p.rewards.badges).toEqual(["b1"]);
    expect(p.unlockedAreas).toEqual(["area-x"]);
    expect(p.rewards.xp.total).toBe(10);
  });
});

describe("describeObjectives", () => {
  it("menampilkan hitungan nol sebelum diambil dan penuh setelah selesai", () => {
    expect(describeObjectives(createProgress(), Q1).map((r) => r.count)).toEqual([0, 0]);
    const p = finish(createProgress(), Q1);
    expect(describeObjectives(p, Q1).every((r) => r.done)).toBe(true);
  });
});
