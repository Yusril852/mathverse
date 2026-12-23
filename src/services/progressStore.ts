import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { mergeProgress } from "@/game/quests/merge";
import { sanitizeProgress } from "@/game/quests/sanitize";
import type { PlayerProgress } from "@/game/quests/types";

/** Akses `playerProgress/{uid}`. Hanya dokumen langsung (tanpa query, tanpa indeks). */
export interface ProgressStore {
  load: () => Promise<PlayerProgress>;
  /** Menggabungkan dengan isi server lalu menulis; mengembalikan yang tersimpan. */
  save: (local: PlayerProgress) => Promise<PlayerProgress>;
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
  const ref = () => doc(requireFirebase().db, COLLECTIONS.playerProgress, uid);
  return {
    load: async () => sanitizeProgress((await withTimeout(getDoc(ref()))).data()),
    save: async (local) => {
      const target = ref();
      return withTimeout(
        runTransaction(requireFirebase().db, async (tx) => {
          const remote = sanitizeProgress((await tx.get(target)).data());
          const next = mergeProgress(remote, local, true);
          tx.set(target, { ...next, updatedAt: serverTimestamp() });
          return next;
        }),
      );
    },
  };
}
