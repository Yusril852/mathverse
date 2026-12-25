import { describe, it, expect } from "vitest";
import { algebraBank } from "@/learning/questionBank/algebra";
import { QUEST_IDS } from "@/content/quests/quests";
import { visibleNav } from "@/app/navigation";
import { displayProgress } from "./display";

describe("Prestasi siswa", () => {
  it("hanya tersedia di navigasi siswa", () => {
    expect(visibleNav("student").some((i) => i.to === "/achievements")).toBe(true);
    expect(visibleNav("admin").some((i) => i.to === "/achievements")).toBe(false);
  });
  it("akun baru mulai dari level 1", () => {
    expect(displayProgress()).toMatchObject({
      remaining: 50,
      level: { level: 1, into: 0 },
      xp: { total: 0 },
    });
  });
  it("mengabaikan skor kiriman dan menghitung soal unik per subbab", () => {
    const saved = {
      xp: { total: 999 },
      mastered: [...algebraBank.slice(0, 10).map((q) => q.id), algebraBank[0]!.id, "asing"],
    };
    const p = displayProgress(saved);
    expect(p.xp.total).toBe(75);
    expect(p.topics.map((t) => t.count)).toEqual([5, 0, 0]);
    expect(p.achievements[0]?.status).toBe("locked");
  });
  it("menampilkan progres level dan prestasi untuk seluruh konten", () => {
    const p = displayProgress({
      quests: { completed: Object.fromEntries(QUEST_IDS.map((q) => [q, 1])) },
      mastered: algebraBank.map((q) => q.id),
    });
    expect(p).toMatchObject({
      remaining: 440,
      xp: { total: 2310 },
      level: { level: 10, into: 60, needed: 500 },
    });
    expect(p.achievements.map((a) => a.status)).toEqual([
      "unlocked",
      "locked",
      "locked",
      ...Array(3).fill("coming"),
    ]);
  });
});
it("hadiah dan penguasaan hanya dari progres unik", () => {
  const ids = algebraBank.map((q) => q.id);
  const p = displayProgress({
    quests: { completed: { [QUEST_IDS[0]!]: 1, palsu: 2 } },
    mastered: [...ids, ...ids, "asing"],
  });
  expect(p.rewards).toEqual([
    "Medali · Teknisi Aljabar",
    "Medali · Selamat Datang",
    "Lencana · Algebra Explorer",
  ]);
  expect(p.mastery).toEqual({ correct: 225, total: 225 });
  expect(displayProgress().rewards).toEqual([]);
});
