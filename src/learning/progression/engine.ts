/**
 * XP, level, dan achievement. Murni: tanpa jaringan atau penyimpanan. Semua dihitung ulang dari daftar misi
 * selesai dan id soal yang pernah benar; angka XP kiriman klien tidak dipakai.
 */
import { QUESTS } from "@/content/quests/quests";
import { questionBank } from "@/learning/questionBank/all";
import type { Question } from "@/learning/questionBank/types";
import {
  COMING_ACHIEVEMENTS,
  EXPLORER_PER_SUBTOPIC,
  EXPLORER_SUBTOPICS,
  LEVEL_STEP,
  QUESTION_XP,
} from "./rules";

export interface SessionRecord {
  questions: readonly { id: string; outcome: string }[];
}

export interface LevelInfo {
  level: number;
  /** XP sejak awal level ini. */
  into: number;
  /** Lebar level ini. */
  needed: number;
}

export interface Achievement {
  id: string;
  name: string;
  status: "unlocked" | "locked" | "coming";
  progress: number;
  target: number;
}

export interface Progression {
  xp: { total: number; quest: number; practice: number };
  level: LevelInfo;
  achievements: Achievement[];
}

const BANK = new Map(questionBank.map((q) => [q.id, q]));

/** Gabungkan hasil sesi ke daftar soal yang sudah dikuasai; id di luar bank diabaikan. */
export function masteredQuestions(
  sessions: readonly SessionRecord[],
  previous: Iterable<string> = [],
): string[] {
  const ids = new Set(previous);
  for (const s of sessions) {
    for (const q of s.questions) if (q.outcome === "correct") ids.add(q.id);
  }
  return [...ids].filter((id) => BANK.has(id)).sort();
}

/** Level L dimulai pada LEVEL_STEP × L(L−1)/2 XP. */
export const levelStart = (level: number) => (LEVEL_STEP * level * (level - 1)) / 2;

export function levelFor(xp: number): LevelInfo {
  const safe = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
  let level = 1;
  while (safe >= levelStart(level + 1)) level += 1;
  return { level, into: safe - levelStart(level), needed: LEVEL_STEP * level };
}

export function computeProgression(input: {
  completedQuests: Readonly<Record<string, number>>;
  mastered: Iterable<string>;
}): Progression {
  const quest = QUESTS.reduce(
    (sum, q) => sum + (Object.hasOwn(input.completedQuests, q.questId) ? q.rewards.xp : 0),
    0,
  );
  const known = [...new Set(input.mastered)]
    .map((id) => BANK.get(id))
    .filter((q): q is Question => q !== undefined);
  const practice = known.reduce((sum, q) => sum + QUESTION_XP[q.difficulty], 0);

  const target = EXPLORER_PER_SUBTOPIC * EXPLORER_SUBTOPICS.length;
  const progress = EXPLORER_SUBTOPICS.reduce(
    (sum, subtopic) =>
      sum + Math.min(EXPLORER_PER_SUBTOPIC, known.filter((q) => q.subtopic === subtopic).length),
    0,
  );
  const explorer: Achievement = {
    id: "algebra-explorer",
    name: "Algebra Explorer",
    status: progress === target ? "unlocked" : "locked",
    progress,
    target,
  };

  const badges = COMING_ACHIEVEMENTS.slice(0, 2).map((a, i): Achievement => {
    const count = (id: string) => Math.min(5, known.filter((q) => q.subtopic === id).length);
    const progress = i === 0 ? count("sudut") : count("sebangun") + count("segitiga");
    const target = i === 0 ? 5 : 10;
    return { ...a, target, progress, status: progress === target ? "unlocked" : "locked" };
  });
  const total = quest + practice;
  return {
    xp: { total, quest, practice },
    level: levelFor(total),
    achievements: [
      explorer,
      ...badges,
      ...COMING_ACHIEVEMENTS.slice(2).map((a) => ({
        ...a,
        status: "coming" as const,
        progress: 0,
        target: 0,
      })),
    ],
  };
}
