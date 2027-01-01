import { gameAudio } from "@/game/audio";
import { saveProgress } from "./xp";
import type { Attempt } from "@/learning/progression/verify";
import { TIMEOUT_MS } from "./progressStore";

/** `pending`: belum ada jawaban server. */
export type SaveResult = "saved" | "pending" | "failed" | "cooldown" | "limit";

export type PracticeSaver = (
  summary: Attempt,
  settled?: (status: SaveResult) => void,
) => Promise<SaveResult>;

/** Kirim satu kali per sesi. Tidak pernah melempar galat. */
export function practiceSaver(uid: string): PracticeSaver {
  return async (summary, settled) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const write = saveProgress(uid, { kind: "practice", attempt: summary }).then(
        ({ status, levelUp }) => {
          if (levelUp) gameAudio.play("level");
          return status;
        },
        () => "failed" as const,
      );
      const slow = new Promise<SaveResult>((resolve) => {
        timer = setTimeout(() => resolve("pending"), TIMEOUT_MS);
      });
      const result = await Promise.race([write, slow]);
      if (result === "pending" && settled) void write.then(settled);
      return result;
    } catch {
      return "failed";
    } finally {
      clearTimeout(timer);
    }
  };
}
