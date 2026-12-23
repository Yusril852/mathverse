import type { AnswerKey, Question } from "@/learning/questionBank/types";
import {
  compact,
  isWellFormed,
  MAX_INPUT_LENGTH,
  normalizeText,
  parseNumber,
  parseTerms,
  stripVariable,
} from "./normalize";

/** Penilaian di klien: hanya untuk latihan mandiri sampai validasi server ada (Fase 14). */
export const PRACTICE_LABEL = "Latihan mandiri, bukan nilai akademik";

export type Answer =
  | { type: "multiple-choice"; optionId: string }
  | { type: "true-false"; value: boolean }
  | { type: "short-answer"; text: string };

export type InvalidReason = "empty" | "too-long" | "unreadable" | "wrong-type" | "unknown-option";

/** Alasan khusus sebuah jawaban salah, untuk umpan balik yang lebih tepat. */
export type IncorrectNote = "term-order" | "not-simplified";

export const FEEDBACK: Record<IncorrectNote, string> = {
  "term-order": "Tulis dalam urutan baku: suku bervariabel di depan, lalu konstanta",
  "not-simplified": "Nilainya sudah senilai, tetapi belum dalam bentuk paling sederhana",
};

/** `invalid` berarti jawaban belum bisa dinilai: minta diperbaiki, jangan hitung sebagai salah. */
export type Grade =
  | { status: "correct" }
  | { status: "incorrect"; note?: IncorrectNote }
  | { status: "invalid"; reason: InvalidReason };

const CORRECT: Grade = { status: "correct" };
const INCORRECT: Grade = { status: "incorrect" };
const invalid = (reason: InvalidReason): Grade => ({ status: "invalid", reason });
const verdict = (ok: boolean): Grade => (ok ? CORRECT : INCORRECT);

function stripUnits(text: string, units: readonly string[] = []): string {
  let out = text;
  for (const unit of units.map(normalizeText)) {
    if (out.startsWith(unit)) out = out.slice(unit.length).replace(/^\.? ?/, "");
    else if (out.endsWith(unit)) out = out.slice(0, -unit.length).trimEnd();
  }
  return out;
}

function gradeNumber(text: string, key: Extract<AnswerKey, { kind: "number" }>): Grade {
  const body = stripUnits(stripVariable(text, key.variable), key.units);
  const given = parseNumber(stripVariable(body, key.variable));
  if (!given) return invalid("unreadable");
  const expected = parseNumber(normalizeText(key.value));
  if (!expected) return invalid("unreadable");
  const sameValue = given.n * expected.d === expected.n * given.d;
  if (key.equivalent) return verdict(sameValue);
  // Bentuk harus sama; untuk pecahan dan campuran penyebutnya juga (6/8 bukan 3/4).
  const sameShape =
    given.form === expected.form && (given.form === "decimal" || given.d === expected.d);
  const isFraction = (f: string) => f === "fraction" || f === "mixed";
  if (sameValue && !sameShape && isFraction(given.form) && isFraction(expected.form)) {
    if (given.d > expected.d) return { status: "incorrect", note: "not-simplified" };
  }
  return verdict(sameValue && sameShape);
}

/** "5x/6" dan "(3x+1)/2" dipisah menjadi pembilang dan penyebut; bentuk lain berpenyebut 1. */
function splitFraction(s: string): { num: string; den: bigint } {
  const m = /^(?:\(([^()]+)\)|([+-]?[\d.,]*(?:[a-z](?:\^\d+)?)+))\/([1-9]\d*)$/.exec(s);
  return m ? { num: (m[1] ?? m[2])!, den: BigInt(m[3]!) } : { num: s, den: 1n };
}

/** Sidik bentuk: suku-suku pembilang dan penyebut. Null bila di luar jangkauan pengurai. */
function shape(s: string, anyOrder: boolean): string | null {
  const { num, den } = splitFraction(s);
  const terms = parseTerms(num, anyOrder);
  return terms && `${terms.join(" ")} : ${den}`;
}

/** Pecahan aljabar senilai tetapi penyebutnya lebih besar dari kunci, mis. "10x/12" untuk "5x/6". */
function isUnsimplified(given: string, expected: string): boolean {
  const a = splitFraction(given);
  const b = splitFraction(expected);
  if (a.den <= b.den || b.den === 1n) return false;
  const ta = parseTerms(a.num, false);
  const tb = parseTerms(b.num, false);
  if (!ta || !tb || ta.length !== tb.length) return false;
  const parts = (t: string) => /^([+-]\d+)\/(\d+)(.*)$/.exec(t)!;
  return ta.every((term, i) => {
    const [, n1, d1, v1] = parts(term);
    const [, n2, d2, v2] = parts(tb[i]!);
    return v1 === v2 && BigInt(n1!) * BigInt(d2!) * b.den === BigInt(n2!) * BigInt(d1!) * a.den;
  });
}

function gradeExpression(text: string, key: Extract<AnswerKey, { kind: "expression" }>): Grade {
  const clean = (s: string) => compact(stripVariable(s, key.variable));
  const given = clean(text);
  if (given === null || !isWellFormed(given)) return invalid("unreadable");
  const accepted = key.accepted
    .map((raw) => clean(normalizeText(raw)))
    .filter((s): s is string => s !== null);
  const matches = (anyOrder: boolean) => {
    const mine = shape(given, anyOrder);
    return accepted.some((e) => e === given || (mine !== null && shape(e, anyOrder) === mine));
  };
  // Default: urutan baku ketat mengikuti kunci. `anyOrder` harus diminta secara khusus.
  if (matches(key.anyOrder ?? false)) return CORRECT;
  if (matches(true)) return { status: "incorrect", note: "term-order" };
  if (accepted.some((e) => isUnsimplified(given, e))) {
    return { status: "incorrect", note: "not-simplified" };
  }
  return INCORRECT;
}

/** Kata: abaikan tanda baca di ujung serta beda spasi dan tanda hubung. */
const plainWords = (s: string) =>
  normalizeText(s)
    .replace(/^["'“”‘’ ]+|["'“”‘’.!? ]+$/g, "")
    .replace(/[- ]+/g, " ");

export function gradeShortAnswer(input: string, key: AnswerKey): Grade {
  if (typeof input !== "string") return invalid("wrong-type");
  if (input.length > MAX_INPUT_LENGTH) return invalid("too-long");
  const text = normalizeText(input);
  if (!text) return invalid("empty");
  if (key.kind === "number") return gradeNumber(text, key);
  if (key.kind === "expression") return gradeExpression(text, key);
  const given = plainWords(text);
  if (!given) return invalid("empty");
  return verdict(key.accepted.some((a) => plainWords(a) === given));
}

export function gradeAnswer(question: Question, answer: Answer): Grade {
  if (answer?.type !== question.type) return invalid("wrong-type");
  if (question.type === "multiple-choice" && answer.type === "multiple-choice") {
    if (!question.options.some((o) => o.id === answer.optionId)) return invalid("unknown-option");
    return verdict(answer.optionId === question.correctOptionId);
  }
  if (question.type === "true-false" && answer.type === "true-false") {
    if (typeof answer.value !== "boolean") return invalid("wrong-type");
    return verdict(answer.value === question.correct);
  }
  if (question.type === "short-answer" && answer.type === "short-answer") {
    return gradeShortAnswer(answer.text, question.answer);
  }
  return invalid("wrong-type");
}

export interface Score {
  correct: number;
  /** Jawaban yang bisa dinilai (tanpa `invalid`). */
  graded: number;
  percent: number;
}

export function summarize(grades: readonly Grade[]): Score {
  const graded = grades.filter((g) => g.status !== "invalid").length;
  const correct = grades.filter((g) => g.status === "correct").length;
  return { correct, graded, percent: graded ? Math.round((correct / graded) * 100) : 0 };
}
