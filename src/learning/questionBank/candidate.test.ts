import { expect, it } from "vitest";
import { gradeAnswer } from "../assessment/grade";
import { applyCommand, type Attempt } from "../progression/verify";
import { storyCores, storyMissions } from "@/game/story/chapters";
import { BANK_VERSION, questionBank } from "./all";
import { TOPICS } from "./types";

// Kunci acuan untuk 855 varian. 45 soal Aljabar awal diperiksa di algebra/bank.test.ts.
// Hitung dari parameter n = 3..7 tiap skenario, terpisah dari generator dan kunci tersimpan.
function reference(n: number) {
  const v = "pqrst"[n - 3]!,
    b = n - 1,
    a = 5 * n;
  const kinds = ["kategori", "diskret", "kontinu", "kategori", "kategori"];
  const charts = ["batang", "lingkaran", "garis", "batang", "garis"];
  const choose = ["garis", "lingkaran", "batang", "batang", "garis"];
  const f = [1, 2, 3, 4, 5].map((i) => n + i);
  return {
    "alj-unsur": [
      [v, -n, -b, n],
      [b, n, n + 8, -b],
      [8 + b, 1 - n * b, n + 1, 2 * b],
    ],
    "alj-operasi": [
      [2 * n - 1 + v, 12 - n + v, 2 * n + 1, n + v + "+" + 2 * n],
      [2 * n - 1 + v + "+" + n, n - 1 + "x+" + (9 - n), 3 * n + 1, n + v + "+" + b],
      [3 * n - 2 + v, b, b * (2 * n + b), 3 * n - 2 + "x+" + (23 - 3 * n)],
    ],
    "alj-model": [
      [n + v + "+" + b, v + "-" + n, n + "x", n * b],
      ["4" + v + "+" + 2 * n, b + "x+" + n * 10, 9 * n - 8, n + v + "+" + n * b],
      [8, n + 11, Math.floor((49 + b) / n) + 1, "6" + v + "+" + 2 * b],
    ],
    "geo-angle": [
      [90 - a, 180 - a, a, 360 - a, a],
      [a, 180 - a, 135 - a, 90 - 10 * n, 90 - n],
      [n, (150 - 3 * n) / 3, 90 - n, 45 - a, n],
    ],
    "geo-scale": [
      [3 * n, n, n, a, 8 * n],
      [3 * n, (n * 200) / 100, n ** 2, 8 * n, 2 * n],
      [n, 8 * n * (n + 2), 2 * n, 25 * n, 2 * n],
    ],
    "geo-triangle": [
      [120 - a, a, 90 - a, 90 - a, 4 * n],
      [3 * n, 2 * n, (n + 2) * 2, 3 * n, n * 12],
      [2 * n, n * 6, Math.sqrt(n * 4 * n), 8 * n, 8 * (n + 2)],
    ],
    "stat-investigasi": [
      ["pengumpulan", "observasi", 2 * n, 10 * n, 2],
      [2 * n, 5 * n, 7 * n, 20, "bias"],
      [40, 5 * n, 8 * n, "sensus", 80],
    ],
    "stat-jenis-data": [kinds, kinds, kinds],
    "stat-diagram-data": [charts, charts, charts],
    "stat-batang": [f.map((x) => 2 * x), f.map((x) => 5 * x - 3 * x), f.map(() => 25)],
    "stat-lingkaran": [f.map(() => 20), f.map(() => 90), f],
    "stat-pilih-diagram": [choose, choose, choose],
  };
}

it("855 varian dinilai sesuai hitungan acuan, termasuk teks dan satuan", () => {
  const bank = new Map(questionBank.map((q) => [q.id, q]));
  const checked = new Set<string>();
  for (let n = 3; n <= 7; n++)
    for (const [topic, levels] of Object.entries(reference(n))) {
      levels.forEach((values, level) =>
        values.forEach((key, index) => {
          const start = topic.startsWith("alj") ? 6 : 1;
          const id = [
            topic,
            level + 1,
            String(start + (n - 3) * values.length + index).padStart(2, "0"),
          ].join("-");
          const question = bank.get(id)!;
          expect(
            gradeAnswer(question, { type: "short-answer", text: String(key) }).status,
            id,
          ).toBe("correct");
          checked.add(id);
        }),
      );
    }
  expect(checked.size).toBe(855);
});

it("36 kelompok latihan lengkap, XP dan medali tetap setelah replay dan reload", () => {
  let mastered: string[] = [];
  const groups = Object.keys(TOPICS);
  for (const topic of groups)
    for (const level of [1, 2, 3]) {
      const tasks = questionBank.filter((q) => q.subtopic === topic && q.difficulty === level);
      expect(tasks).toHaveLength(25);
      for (let i = 0; i < 25; i += 5) {
        const set = tasks.slice(i, i + 5);
        const attempt: Attempt = {
          questionIds: set.map((q) => q.id),
          bankVersion: BANK_VERSION,
          answers: set.map((q) =>
            q.type === "true-false"
              ? { type: q.type, value: q.correct }
              : q.type === "multiple-choice"
                ? { type: q.type, optionId: q.correctOptionId }
                : {
                    type: q.type,
                    text: q.answer.kind === "number" ? q.answer.value : q.answer.accepted[0]!,
                  },
          ),
        };
        const { next } = applyCommand({ mastered }, { kind: "practice", attempt }, 1);
        const restored = JSON.parse(JSON.stringify(next));
        expect(applyCommand(restored, { kind: "practice", attempt }, 2).next).toEqual(next);
        mastered = next.mastered;
        if (mastered.length === 900) {
          expect(next.xp.total).toBe(9000);
          expect(next.achievements.every((a) => a.status === "unlocked")).toBe(true);
        }
      }
    }
  expect(mastered).toHaveLength(900);
  expect(storyCores(new Set(mastered))).toEqual([true, true, true]);
  const partial = storyMissions.filter((m) => !["jenis-data", "diagram-data"].includes(m.topic));
  expect(storyCores(new Set(partial.flatMap((m) => m.questions.map((q) => q.id))))).toEqual([
    true,
    true,
    false,
  ]);
});
