import { describe, expect, it } from "vitest";
import type { Question } from "@/learning/questionBank/types";
import { seededRandom, selectQuestions, shuffledOptions } from "./select";

const make = (n: number, over: Partial<Question> = {}) =>
  ({
    id: `s-${n}`,
    prompt: "?",
    topic: "Bentuk Aljabar",
    subtopic: "unsur-aljabar",
    learningObjective: "uji",
    difficulty: 1,
    cognitiveLevel: "C1",
    explanation: ["uji"],
    type: "multiple-choice",
    options: ["a", "b", "c", "d"].map((id) => ({ id, text: id })),
    correctOptionId: "a",
    ...over,
  }) as Question;

const bank = [1, 2, 3, 4, 5].map((n) => make(n));
const ids = (qs: Question[]) => qs.map((q) => q.id);

describe("pengacakan soal", () => {
  it("benih sama memberi susunan sama, benih beda memberi variasi", () => {
    const pick = (seed: string) =>
      ids(selectQuestions(bank, { count: 5, random: seededRandom(seed) })).join();
    expect(pick("siswa-a:1")).toBe(pick("siswa-a:1"));
    expect(new Set(Array.from({ length: 20 }, (_, i) => pick(`siswa-${i}`))).size).toBeGreaterThan(
      5,
    );
  });

  it("tanpa soal ganda, bank tidak berubah, jumlah aneh aman", () => {
    const out = selectQuestions(bank, { count: 99 });
    expect(new Set(ids(out)).size).toBe(5);
    expect(ids(bank)).toEqual(["s-1", "s-2", "s-3", "s-4", "s-5"]);
    for (const count of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(selectQuestions(bank, { count })).toEqual([]);
    }
  });

  it("mendahulukan yang belum pernah, lalu yang paling lama", () => {
    const history = ["s-1", "s-2", "s-3", "s-1"];
    expect(ids(selectQuestions(bank, { count: 2, history })).sort()).toEqual(["s-4", "s-5"]);
    expect(ids(selectQuestions(bank, { count: 3, history })).sort()).toEqual(["s-2", "s-4", "s-5"]);
  });

  it("menyaring subbab dan tingkat", () => {
    const mixed = [...bank, make(6, { difficulty: 3 }), make(7, { subtopic: "operasi-aljabar" })];
    expect(ids(selectQuestions(mixed, { count: 9, difficulty: 3 }))).toEqual(["s-6"]);
    expect(ids(selectQuestions(mixed, { count: 9, subtopic: "operasi-aljabar" }))).toEqual(["s-7"]);
  });

  it("opsi diacak tanpa hilang dan tanpa mengubah soal", () => {
    const q = make(1);
    const out = shuffledOptions(q, seededRandom("x"));
    expect(out.map((o) => o.id).sort()).toEqual(["a", "b", "c", "d"]);
    expect(q.type === "multiple-choice" && q.options.map((o) => o.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
    expect(shuffledOptions(make(2, { type: "true-false", correct: true } as never))).toEqual([]);
  });
});
