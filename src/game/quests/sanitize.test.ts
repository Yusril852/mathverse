import { describe, expect, it } from "vitest";
import { NPC, QUESTS } from "@/content/quests";
import { acceptQuest, applyEvent, createProgress, turnInQuest } from "./engine";
import { sanitizeProgress } from "./sanitize";

const [Q1, Q2, Q3] = QUESTS;

describe("sanitizeProgress", () => {
  it("data kosong atau sampah menghasilkan progres awal", () => {
    for (const raw of [undefined, null, 5, "x", [], {}]) {
      expect(sanitizeProgress(raw)).toEqual(createProgress());
    }
  });

  it("progres valid dari mesin kembali sama persis (round-trip JSON)", () => {
    let p = acceptQuest(createProgress(), Q1?.questId ?? "", NPC.guardian, 10).progress;
    p = applyEvent(p, { type: "talk", target: NPC.yusril }).progress;
    p = applyEvent(p, { type: "interact", target: "quest-board" }).progress;
    p = turnInQuest(p, Q1?.questId ?? "", NPC.guardian, 20).progress;
    p = acceptQuest(p, Q2?.questId ?? "", NPC.guardian, 30).progress;
    p = applyEvent(p, { type: "visit", target: "plaza-komunitas" }).progress;
    p.checkpoint = { x: 3, z: -4, areaId: "plaza-utama" };
    expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });

  it("menghitung ulang reward dari misi selesai dan mengabaikan XP yang digelembungkan", () => {
    const out = sanitizeProgress({
      completed: { [Q1?.questId ?? ""]: 5 },
      rewards: {
        xp: { total: 999999, bySource: { quest: 999999 } },
        items: ["pedang-dewa"],
        badges: ["x"],
      },
      unlockedAreas: ["gerbang-aljabar"],
    });
    expect(out.rewards.xp).toEqual({ total: Q1?.rewards.xp, bySource: { quest: Q1?.rewards.xp } });
    expect(out.rewards.items).toEqual([]);
    expect(out.rewards.badges).toEqual([]);
    expect(out.unlockedAreas).toEqual([]);
  });

  it("membuang misi tidak dikenal dan waktu selesai yang bukan angka", () => {
    const out = sanitizeProgress({
      completed: { "misi-palsu": 1, [Q1?.questId ?? ""]: "kemarin" },
      active: { "misi-palsu": { startedAt: 1, objectives: {} } },
    });
    expect(out.completed).toEqual({});
    expect(out.active).toEqual({});
  });

  it("membuang misi aktif yang syarat bukanya belum terpenuhi dan tidak menggandakan misi selesai", () => {
    const active = { startedAt: 1, objectives: {}, found: {} };
    const out = sanitizeProgress({
      active: { [Q3?.questId ?? ""]: active, [Q1?.questId ?? ""]: active },
      completed: { [Q1?.questId ?? ""]: 9 },
    });
    expect(out.active).toEqual({});
  });

  it("membatasi hitungan pada target, membuang nilai aneh, dan menghapus id kristal ganda", () => {
    const out = sanitizeProgress({
      completed: { [Q1?.questId ?? ""]: 1, [Q2?.questId ?? ""]: 2 },
      active: {
        [Q3?.questId ?? ""]: {
          startedAt: 7,
          objectives: { "kumpul-kristal": 99 },
          found: { "kumpul-kristal": ["a", "a", "b", 5, "c", "d", "e", "f", "g"] },
        },
      },
    });
    const a = out.active[Q3?.questId ?? ""];
    expect(a?.found["kumpul-kristal"]).toEqual(["a", "b", "c", "d", "e"]);
    expect(a?.objectives["kumpul-kristal"]).toBe(5);
  });

  it("hitungan tujuan non-collect dibatasi pada target dan nilai negatif atau NaN dibuang", () => {
    const out = sanitizeProgress({
      active: {
        [Q1?.questId ?? ""]: { startedAt: 1, objectives: { "sapa-guru": 50, "baca-papan": -3 } },
      },
    });
    expect(out.active[Q1?.questId ?? ""]?.objectives).toEqual({ "sapa-guru": 1 });
    const nan = sanitizeProgress({
      active: { [Q1?.questId ?? ""]: { startedAt: Number.NaN, objectives: {} } },
    });
    expect(nan.active).toEqual({});
  });

  it("checkpoint di luar batas dunia atau bukan angka dibuang (pemain kembali ke spawn)", () => {
    expect(
      sanitizeProgress({ checkpoint: { x: 3, z: 4, areaId: "plaza-utama" } }).checkpoint,
    ).toEqual({
      x: 3,
      z: 4,
      areaId: "plaza-utama",
    });
    expect(sanitizeProgress({ checkpoint: { x: 500, z: 0 } }).checkpoint).toBeNull();
    expect(sanitizeProgress({ checkpoint: { x: "3", z: 0 } }).checkpoint).toBeNull();
    expect(sanitizeProgress({ checkpoint: { x: Number.NaN, z: 0 } }).checkpoint).toBeNull();
    expect(
      sanitizeProgress({ checkpoint: { x: 1, z: 1, areaId: 7 } }).checkpoint?.areaId,
    ).toBeNull();
  });
});
