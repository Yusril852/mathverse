import { describe, expect, it } from "vitest";
import type { Question } from "./types";
import { validateBank, validateQuestion } from "./validate";

const meta = {
  id: "alj-unsur-1-01",
  prompt: "Koefisien x pada 3x + 5 adalah …",
  topic: "Bentuk Aljabar",
  subtopic: "unsur-aljabar" as const,
  learningObjective: "Mengenali koefisien",
  difficulty: 1 as const,
  cognitiveLevel: "C1" as const,
  explanation: ["Koefisien adalah bilangan pengali variabel.", "Jadi jawabannya 3."],
};
const short: Question = { ...meta, type: "short-answer", answer: { kind: "number", value: "3" } };
const choice: Question = {
  ...meta,
  id: "alj-unsur-1-02",
  type: "multiple-choice",
  options: [
    { id: "a", text: "3" },
    { id: "b", text: "5" },
    { id: "c", text: "x" },
  ],
  correctOptionId: "a",
};

describe("skema soal", () => {
  it("soal yang benar lolos", () => {
    expect(validateBank([short, choice])).toEqual([]);
  });

  it("menolak metadata kosong atau di luar rentang", () => {
    const bad = {
      ...short,
      id: "Soal 1",
      prompt: " ",
      subtopic: "toString",
      difficulty: 4,
      cognitiveLevel: "C7",
      explanation: [],
      timeSeconds: 0,
    } as unknown as Question;
    expect(validateQuestion(bad)).toHaveLength(7);
  });

  it("menolak kunci yang salah bentuk dan id ganda", () => {
    const problems = validateBank([
      { ...short, answer: { kind: "number", value: "tiga" } },
      { ...short, answer: { kind: "expression", accepted: [] } },
      { ...choice, correctOptionId: "z" },
      {
        ...choice,
        id: "alj-unsur-1-03",
        options: [
          { id: "a", text: "3" },
          { id: "a", text: " 3 " },
        ],
      },
    ]);
    expect(problems.join("\n")).toContain('kunci "tiga" tidak bisa dinilai');
    expect(problems.join("\n")).toContain("kunci jawaban kosong");
    expect(problems.join("\n")).toContain("kunci tidak ada di opsi");
    expect(problems.join("\n")).toContain("opsi harus 3 sampai 5");
    expect(problems.join("\n")).toContain("id opsi ganda");
    expect(problems.join("\n")).toContain("teks opsi ganda");
    expect(problems.join("\n")).toContain("id ganda");
  });
});
