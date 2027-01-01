import {
  doc,
  runTransaction,
  serverTimestamp,
  type Firestore,
  type Transaction,
} from "firebase/firestore";
import { levelFor } from "@/learning/progression/engine";
import { requireFirebase } from "@/firebase/app";
import { applyCommand, type Command } from "@/learning/progression/verify";
import type { PracticeSummary } from "@/learning/assessment/submission";
import { boardRow } from "./boardData";

export const slotId = (
  uid: string,
  s: Pick<PracticeSummary, "subtopic" | "difficulty">,
  slot: 1 | 2,
) => "spark_" + s.subtopic + "_" + s.difficulty + "_" + slot + "_" + uid;

export function chooseSlot(firstAt: number | undefined, full: boolean, now: number) {
  if (full) return "limit";
  if (firstAt === undefined) return 1;
  return now - firstAt < 3000 ? "cooldown" : 2;
}

async function saveHistory(
  tx: Transaction,
  db: Firestore,
  uid: string,
  s: PracticeSummary,
  now: number,
) {
  const slot = (n: 1 | 2) => doc(db, "submissions", slotId(uid, s, n));
  const first = await tx.get(slot(1));
  const full = first.exists() && (await tx.get(slot(2))).exists();
  const attempt = chooseSlot(first.data()?.createdAt.toMillis(), full, now);
  if (typeof attempt !== "number") return attempt;
  tx.set(slot(attempt), {
    ...s,
    uid,
    attempt,
    verificationMode: "client-spark",
    createdAt: serverTimestamp(),
  });
  return "saved" as const;
}

// Baca ulang di setiap retry. Jam klik tetap sama agar retry tidak menghabiskan slot kedua.
export async function saveProgress(uid: string, command: Command, db = requireFirebase().db) {
  const now = Date.now();
  const ref = doc(db, "progressSummaries", uid);
  return runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    const old = current.data() ?? { quests: (await tx.get(doc(db, "playerProgress", uid))).data() };
    const { next, submission } = applyCommand(old, command, now);
    const changed =
      !current.exists() ||
      current.get("achievements") !== undefined ||
      !submission ||
      next.mastered.some((id) => !old.mastered?.includes(id));
    const user = changed ? (await tx.get(doc(db, "users", uid))).data() : undefined;
    const profile = changed ? (await tx.get(doc(db, "publicProfiles", uid))).data() : undefined;
    const status: "cooldown" | "limit" | "saved" = submission
      ? await saveHistory(tx, db, uid, submission, now)
      : "saved";
    if (changed) {
      if (!user || !profile) throw new Error("Profil siswa belum lengkap");
      const row = await boardRow(user, profile, next.xp.total);
      const { quests, mastered, xp } = next;
      tx.set(ref, { quests, mastered, xp, updatedAt: serverTimestamp() });
      tx.set(doc(db, "leaderboard", uid), row);
    }
    return {
      quests: next.quests,
      status,
      levelUp: next.level.level > levelFor(old.xp?.total ?? 0).level,
    } as const;
  });
}
