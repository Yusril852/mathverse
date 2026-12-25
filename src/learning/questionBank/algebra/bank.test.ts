import { describe, expect, it } from "vitest";
import { FEEDBACK, gradeAnswer, gradeShortAnswer } from "@/learning/assessment/grade";
import { isStandardOrder, normalizeText, parseNumber } from "@/learning/assessment/normalize";
import { parseRichText } from "../fraction";
import { validateBank, validateQuestion } from "../validate";
import { algebraBank } from "./index";
import { frac } from "./builder";

const byId = (id: string) => algebraBank.find((q) => q.id === `alj-${id}`)!;

/**
 * Kunci dihitung ulang secara terpisah dari bank. Isian bentuk aljabar: fungsi soal aslinya, diuji di beberapa
 * nilai. Pilihan ganda: teks opsi benar. Benar/salah: boolean. Bilangan: hasil hitung.
 */
type Fn = (v: number) => number;
const EXPR: Record<string, Fn> = {
  "operasi-1-01": (x) => 4 * x + 3 * x,
  "operasi-1-04": (x) => 3 * (x + 2),
  "operasi-2-01": (x) => 5 * x + 7 - 2 * x - 3,
  "operasi-2-03": (x) => -2 * (x - 4),
  "operasi-2-05": (x) => x / 2 + x / 3,
  "operasi-3-01": (x) => 3 * (2 * x - 1) - 2 * (x - 5),
  "operasi-3-03": (x) => (x + 1) / 2 + (x - 2) / 4,
  "model-1-02": (y) => y + y + y + y,
  "model-1-05": (p) => p * 6,
  "model-2-01": (t) => 3000 + 2000 * t,
  "model-2-03": (n) => 50000 - 4000 * n,
  "model-3-02": (x) => 2 * (x + (2 * x - 3)),
  "model-3-03": (u) => u - u / 2 - u / 5,
};
const NUMBER: Record<string, number> = {
  "unsur-1-02": -8,
  "unsur-1-05": 11,
  "unsur-2-02": -1,
  "unsur-3-01": 3 - 1,
  "unsur-3-03": 6 - 4 - 3,
  "operasi-3-05": 2 * (-3) ** 2 - -3 + 4,
  "model-2-05": 5000 * 6 + 7000,
  "model-3-05": (55000 - 20000) / 5000,
};
const CHOICE: Record<string, string> = {
  "unsur-1-01": "x",
  "unsur-1-04": "3",
  "unsur-2-01": "5pq dan −2pq",
  "unsur-2-04": frac(1, 4),
  "unsur-3-02": "Ada dua suku yang sejenis, yaitu 5a dan a",
  "unsur-3-05": frac(2, 3),
  "operasi-1-02": "5a",
  "operasi-1-05": "10y",
  "operasi-2-02": "2a + 3",
  "operasi-3-02": "x² + 5x + 6",
  "model-1-01": "x + 3",
  "model-1-04": frac("m", 5),
  "model-2-02": "(4x + 8) cm",
  "model-3-01": "3n + 3",
};
const TRUE_FALSE: Record<string, boolean> = {
  "unsur-1-03": false,
  "unsur-2-03": true,
  "unsur-3-04": false,
  "operasi-1-03": false,
  "operasi-2-04": [1, 5].every((x) => (6 * x + 9) / 3 === 2 * x + 3),
  "operasi-3-04": [1, 5].every((x) => (x + 4) ** 2 === x * x + 16),
  "model-1-03": false,
  "model-2-04": [1, 9].every((a) => 2 * (a + 5) === 2 * a + 5),
  "model-3-04": [2, 7].every((a) => 2 * a + 3 * 4 === 5 * a * 4),
};
const TEXT: Record<string, string> = { "unsur-2-05": "sejenis" };

/** Menghitung kunci linear satu variabel, mis. "-2x+8" atau "5x/6". */
function evaluate(key: string, v: number): number {
  const [, body = "", den = "1"] = /^([^/]+)(?:\/(\d+))?$/.exec(key)!;
  const terms = body.match(/[+-]?[^+-]+/g)!;
  const sum = terms.reduce((total, t) => {
    const coefficient = t.replace(/[a-z]$/, "");
    if (coefficient === t) return total + Number(t);
    const c = coefficient === "" || coefficient === "+" ? 1 : coefficient === "-" ? -1 : null;
    return total + (c ?? Number(coefficient)) * v;
  }, 0);
  return sum / Number(den);
}

describe("bank soal Aljabar", () => {
  it("225 soal: 25 per tingkat per subbab, tiga jenis, sah menurut skema", () => {
    expect(validateBank(algebraBank)).toEqual([]);
    expect(algebraBank).toHaveLength(225);
    for (const subtopic of ["unsur-aljabar", "operasi-aljabar", "pemodelan-aljabar"]) {
      for (const difficulty of [1, 2, 3]) {
        const cell = algebraBank.filter(
          (q) => q.subtopic === subtopic && q.difficulty === difficulty,
        );
        expect(cell).toHaveLength(25);
        expect(new Set(cell.map((q) => q.type)).size).toBe(3);
      }
    }
  });

  it("tanpa id atau teks soal ganda", () => {
    expect(new Set(algebraBank.map((q) => q.id)).size).toBe(225);
    expect(new Set(algebraBank.map((q) => normalizeText(q.prompt))).size).toBe(225);
  });

  it("45 soal awal punya pemeriksa kunci tersendiri", () => {
    const covered = [EXPR, NUMBER, CHOICE, TRUE_FALSE, TEXT].flatMap(Object.keys);
    expect(covered.map((id) => `alj-${id}`).sort()).toEqual(
      algebraBank
        .slice(0, 45)
        .map((q) => q.id)
        .sort(),
    );
  });

  it("kunci isian cocok dengan hitungan ulang", () => {
    for (const [id, fn] of Object.entries(EXPR)) {
      const q = byId(id);
      if (q.type !== "short-answer" || q.answer.kind !== "expression") throw new Error(id);
      expect(q.answer.anyOrder).toBeUndefined();
      for (const key of q.answer.accepted) {
        for (const v of [-3, 0, 2, 10]) expect(evaluate(key, v), id).toBeCloseTo(fn(v), 9);
      }
    }
    for (const [id, expected] of Object.entries(NUMBER)) {
      const q = byId(id);
      if (q.type !== "short-answer" || q.answer.kind !== "number") throw new Error(id);
      const value = parseNumber(q.answer.value)!;
      expect(Number(value.n) / Number(value.d), id).toBe(expected);
    }
    for (const [id, expected] of Object.entries(TEXT)) {
      const q = byId(id);
      if (q.type !== "short-answer") throw new Error(id);
      expect(gradeShortAnswer(expected, q.answer).status).toBe("correct");
    }
  });

  it("kunci pilihan ganda dan benar/salah cocok", () => {
    for (const [id, text] of Object.entries(CHOICE)) {
      const q = byId(id);
      if (q.type !== "multiple-choice") throw new Error(id);
      expect(q.options.find((o) => o.id === q.correctOptionId)?.text, id).toBe(text);
      expect(gradeAnswer(q, { type: q.type, optionId: q.correctOptionId }).status).toBe("correct");
    }
    for (const [id, value] of Object.entries(TRUE_FALSE)) {
      const q = byId(id);
      if (q.type !== "true-false") throw new Error(id);
      expect(q.correct, id).toBe(value);
    }
  });

  it("instruksi isian pecahan meminta bentuk paling sederhana", () => {
    for (const q of algebraBank) {
      if (q.type !== "short-answer" || q.answer.kind !== "expression") continue;
      if (q.answer.accepted.some((a) => a.includes("/"))) {
        expect(q.prompt, q.id).toContain("paling sederhana");
      }
    }
  });
});

describe("urutan baku ketat", () => {
  const key = { kind: "expression", accepted: ["3x+5"] } as const;
  const grade = (input: string, accepted: string) =>
    gradeShortAnswer(input, { kind: "expression", accepted: [accepted] });

  it("menerima spasi, menolak urutan terbalik dengan umpan balik", () => {
    for (const ok of ["3x+5", "3x + 5", "+3x+5"]) {
      expect(gradeShortAnswer(ok, { ...key, accepted: [...key.accepted] }).status).toBe("correct");
    }
    const reversed = { status: "incorrect", note: "term-order" };
    expect(grade("5+3x", "3x+5")).toEqual(reversed);
    expect(grade("7-2x", "-2x+7")).toEqual(reversed);
    expect(grade("6+5x+x^2", "x^2+5x+6")).toEqual(reversed);
    expect(grade("(5+3x)/4", "(3x+5)/4")).toEqual(reversed);
    expect(FEEDBACK["term-order"]).toBe(
      "Tulis dalam urutan baku: suku bervariabel di depan, lalu konstanta",
    );
  });

  it("jawaban yang salah nilainya tidak diberi catatan urutan", () => {
    expect(grade("5+4x", "3x+5")).toEqual({ status: "incorrect" });
    expect(grade("2x+x", "3x")).toEqual({ status: "incorrect" });
  });

  it("memeriksa urutan pangkat, abjad, dan konstanta", () => {
    for (const ok of ["3x+5", "-2x+7", "x^2+5x+6", "x^2+xy+y^2", "2ab+3a-b"]) {
      expect(isStandardOrder(ok), ok).toBe(true);
    }
    for (const bad of ["5+3x", "7-2x", "5x+x^2", "y+x", "2ba", "("]) {
      expect(isStandardOrder(bad), bad).toBe(false);
    }
  });

  it("validator menolak kunci yang tidak baku", () => {
    const q = byId("operasi-1-04");
    const bad = { ...q, answer: { kind: "expression", accepted: ["6+3x"] } } as typeof q;
    expect(validateQuestion(bad)).toContain('kunci "6+3x" tidak dalam urutan baku');
  });

  it("senilai tetapi belum sederhana mendapat umpan balik", () => {
    const note = { status: "incorrect", note: "not-simplified" };
    expect(gradeShortAnswer("6/8", { kind: "number", value: "3/4" })).toEqual(note);
    expect(gradeShortAnswer("2/4", { kind: "number", value: "3/4" })).toEqual({
      status: "incorrect",
    });
    expect(grade("10x/12", "5x/6")).toEqual(note);
    expect(grade("(5x)/6", "5x/6")).toEqual({ status: "correct" });
    expect(grade("5x/12", "5x/6")).toEqual({ status: "incorrect" });
  });
});

describe("pecahan bersusun", () => {
  it("mengurai pecahan biasa, campuran, negatif, dan aljabar", () => {
    expect(parseRichText(`A ${frac("3x + 5", 2)}.`)).toEqual([
      { type: "text", value: "A " },
      { type: "fraction", negative: false, whole: "", num: "3x + 5", den: "2" },
      { type: "text", value: "." },
    ]);
    expect(parseRichText(frac(1, 3, 2))?.[0]).toMatchObject({ whole: "2", num: "1", den: "3" });
    expect(parseRichText("$-\\frac{1}{2}$")?.[0]).toMatchObject({ negative: true });
  });

  it("menolak pecahan ke samping dan markup rusak atau HTML", () => {
    const q = byId("unsur-1-01");
    for (const prompt of [
      "Nilai 3/4",
      "Nilai x / 2",
      "Nilai ¾",
      "Nilai \\frac{1}{2}",
      "$\\frac{1}{2}",
      "$\\frac{1}{0}$",
      "$\\frac{<b>}{2}$",
    ]) {
      expect(validateQuestion({ ...q, prompt }).length, prompt).toBeGreaterThan(0);
    }
  });
});
