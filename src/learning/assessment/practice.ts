/** Alur satu sesi latihan. Murni: tidak menyimpan apa pun. */
import type { ChoiceOption, Difficulty, Question, SubtopicId } from "@/learning/questionBank/types";
import { gradeAnswer, type Answer, type IncorrectNote, type InvalidReason } from "./grade";
import { selectQuestions, shuffledOptions } from "./select";

export const PRACTICE_SIZE = 5;

export type Outcome = "correct" | "incorrect" | "skipped";

export interface PracticeState {
  items: { question: Question; options: ChoiceOption[] }[];
  index: number;
  outcomes: Outcome[];
  /** Hasil soal yang sedang tampil; null selama belum dijawab. */
  feedback: { outcome: Outcome; note?: IncorrectNote } | null;
  /** Permintaan isi ulang; tidak dihitung salah. */
  retry: InvalidReason | null;
}

export function startPractice(
  bank: readonly Question[],
  opts: {
    subtopic?: SubtopicId;
    difficulty?: Difficulty;
    history?: readonly string[];
    random?: () => number;
  } = {},
): PracticeState {
  const questions = selectQuestions(bank, { ...opts, count: PRACTICE_SIZE });
  return {
    items: questions.map((question) => ({
      question,
      options: shuffledOptions(question, opts.random),
    })),
    index: 0,
    outcomes: [],
    feedback: null,
    retry: null,
  };
}

export const isFinished = (s: PracticeState) => s.index >= s.items.length;

export function submit(s: PracticeState, answer: Answer): PracticeState {
  const item = s.items[s.index];
  if (!item || s.feedback) return s;
  const grade = gradeAnswer(item.question, answer);
  if (grade.status === "invalid") return { ...s, retry: grade.reason };
  const note = grade.status === "incorrect" ? grade.note : undefined;
  return {
    ...s,
    retry: null,
    feedback: { outcome: grade.status, note },
    outcomes: [...s.outcomes, grade.status],
  };
}

export function skip(s: PracticeState): PracticeState {
  if (!s.items[s.index] || s.feedback) return s;
  return {
    ...s,
    retry: null,
    feedback: { outcome: "skipped" },
    outcomes: [...s.outcomes, "skipped"],
  };
}

export function next(s: PracticeState): PracticeState {
  return s.feedback ? { ...s, index: s.index + 1, feedback: null, retry: null } : s;
}
