import { saveProgress } from "./xp";
import type { Attempt } from "@/learning/progression/verify";
import { TIMEOUT_MS } from "./progressStore";

/** `pending`: belum ada jawaban server. */
export type SaveResult = "saved" | "pending" | "failed" | "cooldown" | "limit";

export type PracticeSaver = (summary: Attempt) => Promise<SaveResult>;

/** Kirim satu kali per sesi. Tidak pernah melempar galat. */
export function practiceSaver(uid: string): PracticeSaver {
  return async (summary) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const write = saveProgress(uid, { kind: "practice", attempt: summary }).then(
        ({ status }) => status,
      );
      const slow = new Promise<SaveResult>((resolve) => {
        timer = setTimeout(() => resolve("pending"), TIMEOUT_MS);
      });
      return await Promise.race([write, slow]);
    } catch {
      return "failed";
    } finally {
      clearTimeout(timer);
    }
  };
}
