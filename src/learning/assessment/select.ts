import type { ChoiceOption, Difficulty, Question, SubtopicId } from "@/learning/questionBank/types";
import { shuffle } from "@/utils/shuffle";

/** Acak deterministik (mulberry32) dari sebuah benih teks, agar susunan soal bisa dibuat ulang. */
export function seededRandom(seed: string): () => number {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SelectOptions {
  count: number;
  subtopic?: SubtopicId;
  difficulty?: Difficulty;
  /** Id soal yang pernah dikerjakan, dari yang terlama ke yang terbaru. Boleh berulang. */
  history?: readonly string[];
  random?: () => number;
}

/**
 * Memilih soal tanpa pengulangan dalam satu sesi: yang belum pernah dikerjakan didahulukan, lalu yang paling
 * lama tidak muncul. Urutan hasil diacak. Bila bank kurang, hasilnya lebih sedikit dari `count`.
 */
export function selectQuestions(bank: readonly Question[], opts: SelectOptions): Question[] {
  const random = opts.random ?? Math.random;
  const lastSeen = new Map((opts.history ?? []).map((id, i) => [id, i]));
  const pool = bank.filter(
    (q) =>
      (!opts.subtopic || q.subtopic === opts.subtopic) &&
      (!opts.difficulty || q.difficulty === opts.difficulty),
  );
  // Diacak dulu, lalu diurutkan stabil: soal dengan riwayat sama tetap acak.
  const ranked = shuffle(pool, random).sort(
    (a, b) => (lastSeen.get(a.id) ?? -1) - (lastSeen.get(b.id) ?? -1),
  );
  const count = Number.isFinite(opts.count) ? Math.max(0, Math.floor(opts.count)) : 0;
  return shuffle(ranked.slice(0, count), random);
}

/** Opsi pilihan ganda dalam urutan acak. Soal jenis lain tidak punya opsi. */
export function shuffledOptions(
  question: Question,
  random: () => number = Math.random,
): ChoiceOption[] {
  return question.type === "multiple-choice" ? shuffle(question.options, random) : [];
}
