import { recordProgress } from "./xp";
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
      const write = recordProgress(uid, { kind: "practice", attempt: summary }).then(
        () => "saved" as const,
      );
      const slow = new Promise<SaveResult>((resolve) => {
        timer = setTimeout(() => resolve("pending"), TIMEOUT_MS);
      });
      return await Promise.race([write, slow]);
    } catch (error) {
      const failure = error as { code?: unknown; details?: { reason?: unknown } } | null;
      if (
        failure?.code === "functions/resource-exhausted" ||
        failure?.code === "resource-exhausted"
      ) {
        const reason = failure.details?.reason;
        if (reason === "cooldown" || reason === "limit") return reason;
      }
      return "failed";
    } finally {
      clearTimeout(timer);
    }
  };
}
