/** Angka permainan Fase 9 (usulan, bisa diubah pemilik). XP terpisah dari nilai akademik. */
import type { Difficulty, SubtopicId } from "@/learning/questionBank/types";

export const PROGRESSION_LABEL = "Fitur permainan, bukan nilai akademik";

/** XP sekali seumur akun untuk tiap soal yang pernah dijawab benar. */
export const QUESTION_XP: Record<Difficulty, number> = { 1: 5, 2: 10, 3: 15 };

/** Selisih XP naik level bertambah sebesar ini: 0, 50, 150, 300, 500, 750, ... */
export const LEVEL_STEP = 50;

/** Algebra Explorer: soal unik yang benar di tiap subbab (bank sekarang 15 per subbab). */
export const EXPLORER_PER_SUBTOPIC = 5;

export const EXPLORER_SUBTOPICS: readonly SubtopicId[] = [
  "unsur-aljabar",
  "operasi-aljabar",
  "pemodelan-aljabar",
];

/** Achievement yang materinya belum ada: tampil terkunci. */
export const COMING_ACHIEVEMENTS = [
  { id: "angle-detective", name: "Angle Detective" },
  { id: "similarity-master", name: "Similarity Master" },
  { id: "data-investigator", name: "Data Investigator" },
  { id: "diagram-architect", name: "Diagram Architect" },
  { id: "kingdom-champion", name: "Kingdom Champion" },
] as const;

export const BADGE_TOPICS = {
  "angle-detective": ["sudut"],
  "similarity-master": ["sebangun", "segitiga"],
  "data-investigator": ["investigasi", "jenis-data"],
  "diagram-architect": ["diagram-data", "batang", "lingkaran", "pilih-diagram"],
  "kingdom-champion": [
    ...EXPLORER_SUBTOPICS,
    "sudut",
    "sebangun",
    "segitiga",
    "investigasi",
    "jenis-data",
    "diagram-data",
    "batang",
    "lingkaran",
    "pilih-diagram",
  ],
} satisfies Record<string, SubtopicId[]>;
