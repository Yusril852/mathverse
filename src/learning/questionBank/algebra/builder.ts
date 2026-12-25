/** Pembantu penulisan soal: metadata bersama per kelompok (subbab + tingkat). */
import type { AnswerKey, CognitiveLevel, Difficulty, Question, SubtopicId } from "../types";

/** Token pecahan bersusun. */
export const frac = (num: string | number, den: string | number, whole: string | number = "") =>
  `$${whole}\\frac{${num}}{${den}}$`;

export const num = (value: string, extra: { units?: string[] } = {}): AnswerKey => ({
  kind: "number",
  value,
  ...extra,
});
export const expr = (...accepted: string[]): AnswerKey => ({ kind: "expression", accepted });
export const word = (...accepted: string[]): AnswerKey => ({ kind: "text", accepted });

type Body =
  | { type: "multiple-choice"; options: string[]; correct: number }
  | { type: "true-false"; correct: boolean }
  | { type: "short-answer"; answer: AnswerKey };

export interface Draft {
  level: CognitiveLevel;
  prompt: string;
  explanation: string[];
  body: Body;
}

/** `correct` = posisi opsi benar, mulai dari 0. */
export const mc = (
  level: CognitiveLevel,
  prompt: string,
  options: string[],
  correct: number,
  explanation: string[],
): Draft => ({ level, prompt, explanation, body: { type: "multiple-choice", options, correct } });

export const tf = (
  level: CognitiveLevel,
  prompt: string,
  correct: boolean,
  explanation: string[],
): Draft => ({ level, prompt, explanation, body: { type: "true-false", correct } });

export const isian = (
  level: CognitiveLevel,
  prompt: string,
  answer: AnswerKey,
  explanation: string[],
): Draft => ({ level, prompt, explanation, body: { type: "short-answer", answer } });

const CODE: Partial<Record<SubtopicId, string>> = {
  sudut: "angle",
  sebangun: "scale",
  segitiga: "triangle",
  "unsur-aljabar": "unsur",
  "operasi-aljabar": "operasi",
  "pemodelan-aljabar": "model",
};

export function group(
  subtopic: SubtopicId,
  difficulty: Difficulty,
  learningObjective: string,
  drafts: Draft[],
): Question[] {
  return drafts.map(({ level, prompt, explanation, body }, i) => {
    const base = {
      id: `alj-${CODE[subtopic]}-${difficulty}-0${i + 1}`,
      topic: "Bentuk Aljabar",
      subtopic,
      learningObjective,
      difficulty,
      cognitiveLevel: level,
      prompt,
      explanation,
    };
    if (body.type !== "multiple-choice") return { ...base, ...body };
    const options = body.options.map((text, j) => ({ id: "abcde"[j]!, text }));
    return { ...base, type: body.type, options, correctOptionId: options[body.correct]!.id };
  });
}
