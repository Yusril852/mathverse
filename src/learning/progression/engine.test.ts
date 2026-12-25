import { describe, expect, it } from "vitest";
import { MAX_TOTAL_XP, QUEST_IDS } from "@/content/quests/quests";
import { algebraBank } from "@/learning/questionBank/algebra";
import { computeProgression, levelFor, masteredQuestions } from "./engine";

const allQuests = Object.fromEntries(QUEST_IDS.map((id) => [id, 1]));
const ids = algebraBank.map((q) => q.id);

describe("penguasaan soal", () => {
  it("hanya jawaban benar, sekali per soal, dan hanya id yang ada di bank", () => {
    const session = {
      questions: [
        { id: ids[0]!, outcome: "correct" },
        { id: ids[1]!, outcome: "incorrect" },
        { id: ids[2]!, outcome: "skipped" },
        { id: "soal-palsu", outcome: "correct" },
      ],
    };
    expect(masteredQuestions([session, session], [ids[0]!])).toEqual([ids[0]]);
  });
});

describe("level", () => {
  it("naik tepat di ambang", () => {
    expect(levelFor(0)).toEqual({ level: 1, into: 0, needed: 50 });
    expect(levelFor(49).level).toBe(1);
    expect(levelFor(50)).toEqual({ level: 2, into: 0, needed: 100 });
    expect(levelFor(150).level).toBe(3);
    for (const bad of [-5, NaN, Infinity]) expect(levelFor(bad).level).toBe(1);
  });
});

describe("XP dan achievement", () => {
  it("kosong berarti nol", () => {
    const p = computeProgression({ completedQuests: {}, mastered: [] });
    expect(p.xp.total).toBe(0);
    expect(p.achievements.map((a) => a.status)).toEqual([
      "locked",
      "coming",
      "coming",
      "coming",
      "coming",
      "coming",
    ]);
  });

  it("punya batas atas walau masukan diulang atau dikarang", () => {
    const p = computeProgression({
      completedQuests: { ...allQuests, "misi-palsu": 1 },
      mastered: [...ids, ...ids, "soal-palsu"],
    });
    expect(p.xp).toEqual({ quest: MAX_TOTAL_XP, practice: 2250, total: MAX_TOTAL_XP + 2250 });
    expect(p.level.level).toBe(10);
    expect(p.achievements[0]!.status).toBe("unlocked");
  });

  it("Algebra Explorer butuh tiap subbab, tidak cukup satu subbab", () => {
    const of = (subtopic: string, n: number) =>
      algebraBank
        .filter((q) => q.subtopic === subtopic)
        .slice(0, n)
        .map((q) => q.id);
    const run = (mastered: string[]) =>
      computeProgression({ completedQuests: {}, mastered }).achievements[0]!;
    expect(run(of("unsur-aljabar", 15))).toMatchObject({ progress: 5, status: "locked" });
    expect(
      run([...of("unsur-aljabar", 5), ...of("operasi-aljabar", 5), ...of("pemodelan-aljabar", 5)]),
    ).toMatchObject({ progress: 15, target: 15, status: "unlocked" });
  });
});
