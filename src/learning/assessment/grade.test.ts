import { describe, expect, it } from "vitest";
import type { AnswerKey, Question } from "@/learning/questionBank/types";
import { gradeAnswer, gradeShortAnswer, summarize, type Answer } from "./grade";

const check = (key: AnswerKey, status: string, inputs: string[]) => {
  for (const input of inputs) {
    expect(`${input} → ${gradeShortAnswer(input, key).status}`).toBe(`${input} → ${status}`);
  }
};

describe("isian bilangan", () => {
  const minus: AnswerKey = { kind: "number", value: "-5", variable: "x" };

  it("spasi, tanda minus, huruf besar, dan awalan variabel", () => {
    check(minus, "correct", ["-5", "−5", "–5", "  - 5 ", "x = -5", "X=−5", "－５"]);
    check(minus, "incorrect", ["5", "-6", "-50", "-5,0"]);
  });

  it("isian kosong, tidak terbaca, dan ekstrem", () => {
    check(minus, "invalid", ["", "   ", "\u200B", "lima", "- -5", "5-", "y=-5", "3 4", "1e5"]);
    check(minus, "invalid", ["Infinity", "NaN", "1/0", "2+3", "9".repeat(65)]);
    check(minus, "incorrect", ["9".repeat(64)]);
    expect(gradeShortAnswer("9".repeat(65), minus)).toEqual({
      status: "invalid",
      reason: "too-long",
    });
    expect(gradeShortAnswer(5 as unknown as string, minus).status).toBe("invalid");
  });

  it("bentuk ekuivalen hanya bila diminta kunci", () => {
    const exact: AnswerKey = { kind: "number", value: "3/4" };
    check(exact, "correct", ["3/4", " 3 / 4 "]);
    check(exact, "incorrect", ["6/8", "0,75", "4/3", "-3/4"]);
    check({ ...exact, equivalent: true }, "correct", ["6/8", "0,75", "0.75", "0,750", "3/+4"]);
    check({ kind: "number", value: "1 1/2", equivalent: true }, "correct", [
      "3/2",
      "1,5",
      "1 1 / 2",
    ]);
    check({ kind: "number", value: "0,5" }, "correct", ["0,50", "0.5"]);
    check({ kind: "number", value: "0,5" }, "incorrect", ["1/2"]);
  });

  it("pemisah ribuan, awalan Rp, dan satuan", () => {
    const money: AnswerKey = { kind: "number", value: "15000", units: ["Rp"], equivalent: true };
    check(money, "correct", ["15000", "15.000", "Rp15.000", "rp. 15.000", "15.000,00"]);
    check(money, "incorrect", ["15,000", "1500"]);
    check({ kind: "number", value: "12", units: ["cm"] }, "correct", ["12 cm", "12cm"]);
    check({ kind: "number", value: "12" }, "invalid", ["12 cm"]);
  });
});

describe("isian bentuk aljabar", () => {
  const key: AnswerKey = { kind: "expression", accepted: ["3x+5"], anyOrder: true };

  it("menerima variasi penulisan dan urutan suku", () => {
    check(key, "correct", ["3x+5", "3X + 5", "5+3x", "+3x+5", "3*x+5", "3 × x + 5", "3,0x+5"]);
    check(key, "incorrect", ["3x-5", "5x+3", "2x+x+5", "3x+5+0", "3x2+5", "8x"]);
    check(key, "invalid", ["3x+", "3x+(5", ")3x(", "3x @ 5", "tidak tahu!", "3 4x"]);
  });

  it("urutan tetap bila anyOrder tidak diminta", () => {
    check({ kind: "expression", accepted: ["3x+5"] }, "incorrect", ["5+3x"]);
  });

  it("minus, koefisien 1, pangkat, dan urutan huruf", () => {
    const k: AnswerKey = { kind: "expression", accepted: ["x²-2ab-1"], anyOrder: true };
    check(k, "correct", ["x^2 − 2ab − 1", "1x² - 2ba - 1", "-1-2ab+x^2"]);
    check(k, "incorrect", ["x2-2ab-1", "2x-2ab-1", "x^2+2ab-1"]);
  });

  it("bentuk berkurung dicocokkan dengan daftar kunci", () => {
    const k: AnswerKey = { kind: "expression", accepted: ["2(x+3)", "2(3+x)"] };
    check(k, "correct", ["2 (x + 3)", "2(3+x)"]);
    check(k, "incorrect", ["2x+6"]);
  });
});

describe("isian kata", () => {
  it("mengabaikan huruf besar, spasi, tanda baca ujung", () => {
    const key: AnswerKey = { kind: "text", accepted: ["suku sejenis", "variabel"] };
    check(key, "correct", ["  Suku   Sejenis. ", "VARIABEL", "suku-sejenis", '"variabel"']);
    check(key, "incorrect", ["konstanta", "sukusejenis"]);
    check(key, "invalid", ["", " . "]);
  });
});

const base = {
  id: "uji-1",
  prompt: "?",
  topic: "Bentuk Aljabar",
  subtopic: "unsur-aljabar",
  learningObjective: "uji",
  difficulty: 1,
  cognitiveLevel: "C1",
  explanation: ["uji"],
} as const;

describe("gradeAnswer dan skor", () => {
  const mc: Question = {
    ...base,
    explanation: ["uji"],
    type: "multiple-choice",
    options: [
      { id: "a", text: "1" },
      { id: "b", text: "2" },
      { id: "c", text: "3" },
    ],
    correctOptionId: "b",
  };
  const tf: Question = { ...base, explanation: ["uji"], type: "true-false", correct: false };

  it("pilihan ganda dan benar/salah", () => {
    expect(gradeAnswer(mc, { type: "multiple-choice", optionId: "b" }).status).toBe("correct");
    expect(gradeAnswer(mc, { type: "multiple-choice", optionId: "a" }).status).toBe("incorrect");
    expect(gradeAnswer(mc, { type: "multiple-choice", optionId: "z" }).status).toBe("invalid");
    expect(gradeAnswer(mc, { type: "true-false", value: true }).status).toBe("invalid");
    expect(gradeAnswer(tf, { type: "true-false", value: false }).status).toBe("correct");
    expect(gradeAnswer(tf, { type: "true-false", value: true }).status).toBe("incorrect");
    for (const bad of [undefined, null, { type: "true-false", value: "false" }]) {
      expect(gradeAnswer(tf, bad as unknown as Answer).status).toBe("invalid");
    }
  });

  it("jawaban tidak sah tidak masuk penyebut skor", () => {
    expect(
      summarize([
        { status: "correct" },
        { status: "incorrect" },
        { status: "invalid", reason: "empty" },
      ]),
    ).toEqual({ correct: 1, graded: 2, percent: 50 });
    expect(summarize([])).toEqual({ correct: 0, graded: 0, percent: 0 });
  });
});
