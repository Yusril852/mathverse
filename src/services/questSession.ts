import { NPC } from "@/content/quests";
import { acceptQuest, applyEvent, createProgress, turnInQuest } from "@/game/quests/engine";
import type { GameEvent, PlayerProgress, StepResult } from "@/game/quests/types";

/**
 * SEMENTARA (Fase 7 Langkah 2): progres misi hanya di memori tab, per uid. Hilang bila halaman dimuat ulang.
 * Langkah 4 menggantinya dengan `playerProgress/{uid}` di Firestore.
 */
export interface QuestSession {
  get: () => PlayerProgress;
  subscribe: (listener: () => void) => () => void;
  accept: (questId: string) => StepResult;
  emit: (event: GameEvent) => StepResult;
  turnIn: (questId: string) => StepResult;
}

export function createQuestSession(): QuestSession {
  let progress = createProgress();
  const listeners = new Set<() => void>();
  const commit = (result: StepResult) => {
    if (result.progress !== progress) {
      progress = result.progress;
      listeners.forEach((l) => l());
    }
    return result;
  };
  return {
    get: () => progress,
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    accept: (id) => commit(acceptQuest(progress, id, NPC.guardian, Date.now())),
    emit: (ev) => commit(applyEvent(progress, ev)),
    turnIn: (id) => commit(turnInQuest(progress, id, NPC.guardian, Date.now())),
  };
}

const sessions = new Map<string, QuestSession>();

/** Satu sesi per akun, agar progres tidak terbawa saat ganti akun di tab yang sama. */
export function getQuestSession(uid: string): QuestSession {
  let s = sessions.get(uid);
  if (!s) sessions.set(uid, (s = createQuestSession()));
  return s;
}
