import { doc, getDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { gameAudio } from "@/game/audio";
import { saveProgress } from "./xp";
import type { Action } from "@/learning/progression/verify";
import { sanitizeProgress } from "@/game/quests/sanitize";
import type { PlayerProgress } from "@/game/quests/types";

/** Akses `progressSummaries/{uid}`. Hanya dokumen langsung (tanpa query, tanpa indeks). */
export interface ProgressStore {
  load: () => Promise<PlayerProgress>;
  /** Menggabungkan dengan isi server lalu menulis; mengembalikan yang tersimpan. */
  save: (local: PlayerProgress, actions: Action[]) => Promise<PlayerProgress>;
}

export const TIMEOUT_MS = 10_000;

function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

export function firestoreProgressStore(uid: string): ProgressStore {
  const ref = () => doc(requireFirebase().db, "progressSummaries", uid);
  return {
    load: async () => {
      const current = await withTimeout(getDoc(ref()));
      if (current.exists()) return sanitizeProgress(current.get("quests"));
      return sanitizeProgress(
        (await withTimeout(getDoc(doc(requireFirebase().db, "playerProgress", uid)))).data(),
      );
    },
    save: async (local, actions) => {
      const command = { kind: "quests" as const, actions, checkpoint: local.checkpoint };
      const result = await withTimeout(saveProgress(uid, command));
      if (result.levelUp) gameAudio.play("level");
      return result.quests;
    },
  };
}
