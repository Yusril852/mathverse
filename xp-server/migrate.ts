// Alat lokal Admin SDK. Tidak diekspor sebagai endpoint.
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { sanitizeProgress } from "@/game/quests/sanitize";
import { isUnlocked } from "@/game/quests/engine";
import { QUESTS } from "@/content/quests";
import { BANK_VERSION } from "@/learning/questionBank/algebra";
import { summary } from "@/learning/progression/verify";

async function migrate() {
  const [projectId, uid, file, flag] = process.argv.slice(2);
  if (!projectId || !uid || uid.includes("/") || !file)
    throw Error("Gunakan PROJECT UID approval.json [--apply]");
  const approval = JSON.parse(readFileSync(file, "utf8"));
  if (
    approval.uid !== uid ||
    approval.projectId !== projectId ||
    !Array.isArray(approval.mastered) ||
    !Array.isArray(approval.quests)
  )
    throw Error("Periksa berkas persetujuan");
  initializeApp({ projectId });
  const db = getFirestore();
  const ref = db.collection("progressSummaries").doc(uid);
  const verified = new Set<string>(),
    legacy = new Set<string>();
  for (const doc of (await db.collection("submissions").where("uid", "==", uid).get()).docs) {
    const s = doc.data();
    if (s.bankVersion !== BANK_VERSION) continue;
    s.questionIds.forEach((id: string, i: number) => {
      if (s.outcomes[i] === "correct") (s.verified === true ? verified : legacy).add(id);
    });
  }
  const old = sanitizeProgress((await db.collection("playerProgress").doc(uid).get()).data());
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const quests = sanitizeProgress(snap.get("quests"));
    for (const def of QUESTS) {
      const id = def.questId;
      if (
        approval.quests.includes(id) &&
        Object.hasOwn(old.completed, id) &&
        isUnlocked(quests, def)
      ) {
        quests.completed[id] ??= old.completed[id]!;
      }
    }
    const next = summary(sanitizeProgress(quests), [
      ...(snap.get("mastered") ?? []),
      ...verified,
      ...approval.mastered.filter((id: string) => legacy.has(id)),
    ]);
    if (flag === "--apply") tx.set(ref, { ...next, updatedAt: FieldValue.serverTimestamp() });
    return { xp: next.xp, completed: Object.keys(next.quests.completed), mastered: next.mastered };
  });
  process.stdout.write(
    JSON.stringify({
      applied: flag === "--apply",
      legacy: [...legacy],
      legacyQuests: Object.keys(old.completed),
      result,
    }) + "\n",
  );
}
void migrate();
