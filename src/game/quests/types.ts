/** Tipe mesin misi (Fase 7). Murni: tanpa DOM, Three.js, atau jaringan. */

export type ObjectiveType = "talk" | "visit" | "interact" | "collect";

export interface ObjectiveDef {
  id: string;
  type: ObjectiveType;
  /** talk: id NPC; visit: id area; interact: id benda; collect: jenis collectible. */
  target: string;
  /** talk, visit, dan interact selalu 1. collect boleh lebih. */
  count: number;
  text: string;
}

/** Bentuk reward sudah dipisah per jenis agar XP engine (Fase 9) dan inventory (Fase 13) memakainya langsung. */
export interface QuestRewards {
  xp: number;
  items: string[];
  badges: string[];
  unlockAreas: string[];
}

export interface UnlockCondition {
  /** Misi yang harus sudah selesai. */
  quests: string[];
  /** Area yang harus sudah terbuka. */
  areas: string[];
}

export interface QuestDialog {
  offer: string;
  progress: string;
  ready: string;
  complete: string;
}

export type Kingdom = "hub" | "algebra" | "geometry" | "statistics";

/** Skema misi menurut spesifikasi bagian 6. */
export interface QuestDef {
  questId: string;
  name: string;
  kingdom: Kingdom;
  subtopic: string | null;
  description: string;
  npc: string;
  objectives: ObjectiveDef[];
  /** Id soal dari bank soal (Fase 8). Kosong untuk misi pengantar. */
  questions: string[];
  difficulty: 1 | 2 | 3;
  rewards: QuestRewards;
  unlockCondition: UnlockCondition;
  completionCondition: "all-objectives";
  dialog: QuestDialog;
}

export interface ActiveQuest {
  startedAt: number;
  /** Progres per tujuan (0..count). */
  objectives: Record<string, number>;
  /** Id collectible yang sudah diambil per tujuan collect (mencegah hitung ganda). */
  found: Record<string, string[]>;
}

export interface Checkpoint {
  x: number;
  z: number;
  areaId: string | null;
}

/** Isi dokumen `playerProgress/{uid}` (Langkah 4). Nilai reward selalu bisa dihitung ulang dari `completed`. */
export interface PlayerProgress {
  version: 1;
  active: Record<string, ActiveQuest>;
  /** questId ke waktu selesai (ms). Hanya bertambah. */
  completed: Record<string, number>;
  unlockedAreas: string[];
  rewards: {
    xp: { total: number; bySource: Record<string, number> };
    items: string[];
    badges: string[];
  };
  checkpoint: Checkpoint | null;
}

export type QuestStatus = "locked" | "available" | "active" | "ready" | "completed";

export type GameEvent =
  | { type: "talk" | "visit" | "interact"; target: string }
  | { type: "collect"; target: string; id: string };

export type QuestEvent =
  | { type: "accepted"; questId: string }
  | {
      type: "objective";
      questId: string;
      objectiveId: string;
      count: number;
      of: number;
      done: boolean;
    }
  | { type: "ready"; questId: string }
  | { type: "completed"; questId: string; rewards: QuestRewards };

export interface StepResult {
  progress: PlayerProgress;
  events: QuestEvent[];
  ok: boolean;
  reason?: "unknown-quest" | "wrong-npc" | "not-available" | "too-many-active" | "not-ready";
}
