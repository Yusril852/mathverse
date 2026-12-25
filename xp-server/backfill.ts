import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldPath } from "firebase-admin/firestore";
import { refreshBoard } from "./leaderboard";
async function rebuild() {
  const [projectId, flag] = process.argv.slice(2);
  if (!projectId || (flag !== undefined && flag !== "--apply") || process.argv.length > 4)
    throw Error("Gunakan PROJECT [--apply]");
  const applied = flag === "--apply";
  const counts = { upsert: 0, remove: 0, skip: 0, invalid: 0, groupWrites: 0, groupDeletes: 0 };
  initializeApp({ projectId });
  const db = getFirestore();
  for (const source of ["leaderboardKeys", "progressSummaries"]) {
    let cursor = "";
    for (;;) {
      const query = db.collection(source).orderBy(FieldPath.documentId()).select().limit(100);
      const page = await (cursor ? query.startAfter(cursor) : query).get();
      if (page.empty) break;
      for (const row of page.docs) {
        cursor = row.id;
        // UID yang punya ringkasan diproses di putaran kedua saja.
        if (
          source === "leaderboardKeys" &&
          (await db.collection("progressSummaries").doc(cursor).get()).exists
        )
          continue;
        const plan = await refreshBoard(cursor, applied);
        if (plan === "invalid") counts.invalid++;
        else {
          counts[plan.action]++;
          counts.groupWrites += plan.groupWrites;
          counts.groupDeletes += plan.groupDeletes;
        }
      }
    }
  }
  process.stdout.write(JSON.stringify({ projectId, applied, ...counts }) + "\n");
}
void rebuild();
