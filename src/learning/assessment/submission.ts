/** Ringkasan satu sesi latihan untuk `submissions/`. Tanpa nama, email, atau isi ketikan siswa. */
import { BANK_VERSION } from "@/learning/questionBank/algebra";
import type { Difficulty, SubtopicId } from "@/learning/questionBank/types";
import { isFinished, PRACTICE_SIZE, type Outcome, type PracticeState } from "./practice";

export interface PracticeSummary {
  kind: "latihan-mandiri";
  subtopic: SubtopicId;
  difficulty: Difficulty;
  bankVersion: number;
  questionIds: string[];
  outcomes: Outcome[];
  /** Banyaknya jawaban benar. */
  score: number;
}

/** Null bila tidak layak disimpan: belum selesai, semua dilewati, atau bukan satu kelompok penuh. */
export function summarizeSession(state: PracticeState): PracticeSummary | null {
  const first = state.items[0]?.question;
  if (!first || !isFinished(state) || state.items.length !== PRACTICE_SIZE) return null;
  if (state.outcomes.every((o) => o === "skipped")) return null;
  const { subtopic, difficulty } = first;
  const oneGroup = state.items.every(
    ({ question }) => question.subtopic === subtopic && question.difficulty === difficulty,
  );
  if (!oneGroup) return null;
  return {
    kind: "latihan-mandiri",
    subtopic,
    difficulty,
    bankVersion: BANK_VERSION,
    questionIds: state.items.map((i) => i.question.id),
    outcomes: [...state.outcomes],
    score: state.outcomes.filter((o) => o === "correct").length,
  };
}
