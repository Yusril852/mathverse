import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldPath } from "firebase-admin/firestore";
import { refreshBoard } from "./leaderboard";
async function rebuild() {
  const [projectId, flag] = process.argv.slice(2);
  if (!projectId || flag !== "--apply") throw Error("Gunakan PROJECT --apply");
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
        await refreshBoard(cursor);
      }
    }
  }
}
void rebuild();
