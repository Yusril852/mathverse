import type { Action } from "@/learning/progression/verify";
import { NPC } from "@/content/quests";
import { makeCheckpoint, type Point } from "@/game/quests/checkpoint";
import { acceptQuest, applyEvent, createProgress, turnInQuest } from "@/game/quests/engine";
import { mergeProgress } from "@/game/quests/merge";
import type { GameEvent, PlayerProgress, StepResult } from "@/game/quests/types";
import { firestoreProgressStore, type ProgressStore } from "./progressStore";

export const SAVE_DEBOUNCE_MS = 3000;
export const RETRY_MIN_MS = 15_000;
export const RETRY_MAX_MS = 300_000;

export type SyncStatus = "saved" | "pending" | "load-failed" | "save-failed";

/** Progres misi satu akun: di memori, dimuat dari dan disimpan ke `progressSummaries/{uid}`. */
export interface QuestSession {
  get: () => PlayerProgress;
  status: () => SyncStatus;
  subscribe: (listener: () => void) => () => void;
  accept: (questId: string) => StepResult;
  emit: (event: GameEvent) => StepResult;
  turnIn: (questId: string) => StepResult;
  /** Dipanggil saat masuk Hub 3D. Tidak pernah menolak; kegagalan terbaca lewat `status`. */
  load: () => Promise<void>;
  /** Simpan sekarang bila ada perubahan (tab disembunyikan, keluar Hub, koneksi pulih). */
  flush: () => Promise<void>;
  /** Sumber posisi pemain untuk checkpoint; hanya dibaca saat progres berubah. */
  setLocator: (locate: (() => Point | null) | null) => void;
}

export function createQuestSession(store?: ProgressStore): QuestSession {
  let progress = createProgress();
  let status: SyncStatus = "saved";
  let locate: (() => Point | null) | null = null;
  /** Nomor perubahan lokal dan nomor terakhir yang sudah tersimpan. */
  const queue: Action[] = [];
  let revision = 0;
  let savedRevision = 0;
  let loadFailed = false;
  let loading: Promise<void> | null = null;
  let saving: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let retryMs = RETRY_MIN_MS;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());
  const dirty = () => revision !== savedRevision;

  const setStatus = (next: SyncStatus) => {
    if (next === status) return;
    status = next;
    notify();
  };
  const adopt = (next: PlayerProgress) => {
    if (JSON.stringify(next) === JSON.stringify(progress)) return;
    progress = next;
    notify();
  };
  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => void (loadFailed && !dirty() ? load() : flush()), ms);
  };
  const retryLater = () => {
    schedule(retryMs);
    retryMs = Math.min(retryMs * 2, RETRY_MAX_MS);
  };

  function load(): Promise<void> {
    if (!store) return Promise.resolve();
    loading ??= store
      .load()
      .then((remote) => {
        loadFailed = false;
        retryMs = RETRY_MIN_MS;
        adopt(mergeProgress(remote, progress, dirty()));
        setStatus(dirty() ? "pending" : "saved");
      })
      .catch((e: unknown) => {
        console.warn("Progres gagal dimuat", e);
        loadFailed = true;
        setStatus("load-failed");
        retryLater();
      })
      .finally(() => {
        loading = null;
      });
    return loading;
  }

  function flush(): Promise<void> {
    if (!store || !dirty()) return loadFailed ? load() : Promise.resolve();
    if (saving) return saving;
    clearTimeout(timer);
    const actions = queue.slice(0, 64); // Batas replay() per transaksi, termasuk setelah offline.
    const sending = savedRevision + actions.length;
    saving = store
      .save(progress, actions)
      .then((stored) => {
        queue.splice(0, sending - savedRevision);
        savedRevision = sending;
        loadFailed = false;
        retryMs = RETRY_MIN_MS;
        adopt(mergeProgress(stored, progress, dirty()));
        setStatus(dirty() ? "pending" : "saved");
        if (dirty()) schedule(SAVE_DEBOUNCE_MS);
      })
      .catch((e: unknown) => {
        console.warn("Progres gagal disimpan", e);
        setStatus("save-failed");
        retryLater();
      })
      .finally(() => {
        saving = null;
      });
    return saving;
  }

  const commit = (result: StepResult, action: Action): StepResult => {
    if (result.progress === progress) return result;
    const at = locate?.();
    progress = at ? { ...result.progress, checkpoint: makeCheckpoint(at) } : result.progress;
    if (store) queue.push(action);
    revision++;
    if (store) {
      // Pesan gagal dipertahankan sampai penyimpanan benar-benar berhasil.
      if (status === "saved") status = "pending";
      schedule(SAVE_DEBOUNCE_MS);
    }
    notify();
    return { ...result, progress };
  };

  return {
    get: () => progress,
    status: () => status,
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    accept: (id) =>
      commit(acceptQuest(progress, id, NPC.guardian, Date.now()), { type: "accept", target: id }),
    emit: (ev) => commit(applyEvent(progress, ev), ev),
    turnIn: (id) =>
      commit(turnInQuest(progress, id, NPC.guardian, Date.now()), { type: "turnIn", target: id }),
    load,
    flush,
    setLocator: (l) => {
      locate = l;
    },
  };
}

const sessions = new Map<string, QuestSession>();

/** Satu sesi per akun, agar progres tidak terbawa saat ganti akun di tab yang sama. */
export function getQuestSession(uid: string): QuestSession {
  let s = sessions.get(uid);
  if (!s)
    sessions.set(uid, (s = createQuestSession(uid ? firestoreProgressStore(uid) : undefined)));
  return s;
}
