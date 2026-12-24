/** Membaca dan menyaring dokumen `submissions/` untuk tampilan admin. Murni. */
import { ALGEBRA_SUBTOPICS, type Difficulty, type SubtopicId } from "@/learning/questionBank/types";
import type { Outcome } from "./practice";

export interface SubmissionRow {
  id: string;
  uid: string;
  subtopic: SubtopicId;
  difficulty: Difficulty;
  questions: { id: string; outcome: Outcome }[];
  score: number;
  skipped: number;
  /** Null bila waktu server belum terisi. */
  createdAt: Date | null;
}

export interface SubmissionFilter {
  subtopic?: SubtopicId;
  difficulty?: Difficulty;
  /** Id kelas, mis. "7A". Butuh peta uid ke kelas. */
  classId?: string;
}

const OUTCOMES: readonly string[] = ["correct", "incorrect", "skipped"];

/** Null bila bentuknya tidak dikenal (mis. ditulis dari Console). */
export function parseSubmission(id: string, data: unknown): SubmissionRow | null {
  const d = data as Record<string, unknown> | null | undefined;
  if (!d || typeof d.uid !== "string") return null;
  const { subtopic, difficulty, questionIds, outcomes } = d;
  if (typeof subtopic !== "string" || !Object.hasOwn(ALGEBRA_SUBTOPICS, subtopic)) return null;
  if (difficulty !== 1 && difficulty !== 2 && difficulty !== 3) return null;
  if (!Array.isArray(questionIds) || !Array.isArray(outcomes)) return null;
  if (questionIds.length !== outcomes.length) return null;
  if (!outcomes.every((o) => OUTCOMES.includes(o as string))) return null;
  const time = d.createdAt as { toDate?: () => Date } | null | undefined;
  return {
    id,
    uid: d.uid,
    subtopic: subtopic as SubtopicId,
    difficulty,
    questions: questionIds.map((q, i) => ({ id: String(q), outcome: outcomes[i] as Outcome })),
    score: outcomes.filter((o) => o === "correct").length,
    skipped: outcomes.filter((o) => o === "skipped").length,
    createdAt: time?.toDate?.() ?? null,
  };
}

export function filterSubmissions(
  rows: readonly SubmissionRow[],
  filter: SubmissionFilter,
  classOf: (uid: string) => string | undefined,
): SubmissionRow[] {
  return rows.filter(
    (r) =>
      (!filter.subtopic || r.subtopic === filter.subtopic) &&
      (!filter.difficulty || r.difficulty === filter.difficulty) &&
      (!filter.classId || classOf(r.uid) === filter.classId),
  );
}
