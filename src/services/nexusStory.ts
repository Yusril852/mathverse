import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { correctFinale } from "@/game/story/finale";

export function nexusStoryRef(uid: string) {
  return doc(requireFirebase().db, "nexusStories", uid);
}

export async function restoreNexusStage(uid: string, stage: number, answers: number[]) {
  if (!correctFinale(stage, answers)) return false;
  const ref = nexusStoryRef(uid);
  await runTransaction(requireFirebase().db, async (transaction) => {
    const current = (await transaction.get(ref)).data()?.stage ?? 0;
    if (current > stage) return;
    if (current !== stage) throw new Error("Tahap Nexus belum tersedia.");
    transaction.set(ref, { stage: stage + 1, answers, updatedAt: serverTimestamp() });
  });
  return true;
}
