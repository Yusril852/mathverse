import { groups } from "./groups";
import { getFirestore } from "firebase-admin/firestore";
import { publicEntry } from "@/learning/progression/leaderboard";

// Baca ulang sumber di dalam transaksi agar event terlambat tidak mengembalikan skor lama.
export async function refreshBoard(uid: string) {
  const db = getFirestore();
  const key = db.collection("leaderboardKeys").doc(uid);
  const board = db.collection("leaderboard");
  await db.runTransaction(async (tx) => {
    const [user, profile, summary, mapping] = await tx.getAll(
      db.collection("users").doc(uid),
      db.collection("publicProfiles").doc(uid),
      db.collection("progressSummaries").doc(uid),
      key,
    );
    const id = mapping?.get("id");
    const name = profile?.get("publicUsername");
    const entry =
      user?.get("isActive") === true &&
      user.get("role") === "student" &&
      user.get("onboardingCompleted") === true &&
      name === user.get("publicUsername")
        ? publicEntry(name, profile?.get("avatarConfig"), summary?.get("xp.total"))
        : null;
    const keys = entry ? Object.values(groups(user?.data())) : [];
    const bucket = (key: string) => db.collection("boardGroups").doc(key).collection("entries");
    for (const prior of mapping?.get("groups") ?? [])
      if (id && !keys.includes(prior)) tx.delete(bucket(prior).doc(id));
    if (!entry) {
      if (id) {
        tx.delete(board.doc(id));
        tx.delete(key);
      }
      return;
    }
    const target = id ? board.doc(id) : board.doc();
    tx.set(key, { id: target.id, groups: keys });
    for (const group of keys) tx.set(bucket(group).doc(target.id), entry);
    tx.set(target, entry);
  });
}
