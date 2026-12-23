import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import type { PracticeSummary } from "@/learning/assessment/submission";
import { TIMEOUT_MS } from "./progressStore";

/** `pending`: belum ada jawaban server; SDK masih mengantre kiriman selama halaman terbuka. */
export type SaveResult = "saved" | "pending" | "failed";

export type PracticeSaver = (summary: PracticeSummary) => Promise<SaveResult>;

/** Satu dokumen baru per sesi, satu kali tulis. Tidak pernah melempar galat. */
export function practiceSaver(uid: string): PracticeSaver {
  return async (summary) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const ref = doc(collection(requireFirebase().db, COLLECTIONS.submissions));
      const write = setDoc(ref, { ...summary, uid, createdAt: serverTimestamp() }).then(
        () => "saved" as const,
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
