import { error } from "firebase-functions/logger";
import { isPublicUsername } from "@/auth/publicUsername";
import { groups } from "./groups";
import { getFirestore } from "firebase-admin/firestore";
import { publicEntry } from "@/learning/progression/leaderboard";

function validId(v: unknown): v is string {
  return (
    typeof v === "string" &&
    v.length > 0 &&
    !v.includes("/") &&
    v !== "." &&
    v !== ".." &&
    !/^__.*__$/.test(v) &&
    Buffer.byteLength(v) <= 1500
  );
}

function object(v: unknown) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

// Baca ulang sumber di dalam transaksi agar event terlambat tidak mengembalikan skor lama.
export async function refreshBoard(uid: string, apply = true) {
  const db = getFirestore();
  const key = db.collection("leaderboardKeys").doc(uid);
  const board = db.collection("leaderboard");
  return db.runTransaction(async (tx) => {
    const [user, profile, summary, mapping] = await tx.getAll(
      db.collection("users").doc(uid),
      db.collection("publicProfiles").doc(uid),
      db.collection("progressSummaries").doc(uid),
      key,
    );
    const invalid = (source: string) => {
      error("Sinkronisasi leaderboard dilewati karena struktur data tidak valid", { uid, source });
      return "invalid" as const;
    };
    const account = user?.data();
    const identity = profile?.data();
    const progress = summary?.data();
    const id = mapping?.get("id");
    const priorGroups = mapping?.get("groups");
    if (
      mapping?.exists &&
      (!validId(id) ||
        (priorGroups !== undefined &&
          (!Array.isArray(priorGroups) || priorGroups.length > 3 || !priorGroups.every(validId))))
    )
      return invalid("leaderboardKeys");
    if (
      account &&
      (typeof account.role !== "string" ||
        typeof account.isActive !== "boolean" ||
        (account.onboardingCompleted !== undefined &&
          typeof account.onboardingCompleted !== "boolean") ||
        (account.role === "student" &&
          account.isActive &&
          account.onboardingCompleted &&
          (!isPublicUsername(account.publicUsername) ||
            [account.school, account.classId].some((v) => v != null && typeof v !== "string"))))
    )
      return invalid("users");
    if (
      identity &&
      (!isPublicUsername(identity.publicUsername) ||
        (identity.avatarConfig != null && !object(identity.avatarConfig)))
    )
      return invalid("publicProfiles");
    if (
      progress &&
      (!object(progress.xp) || !Number.isSafeInteger(progress.xp.total) || progress.xp.total < 0)
    )
      return invalid("progressSummaries");
    const name = profile?.get("publicUsername");
    const entry =
      user?.get("isActive") === true &&
      user.get("role") === "student" &&
      user.get("onboardingCompleted") === true &&
      name === user.get("publicUsername")
        ? publicEntry(name, profile?.get("avatarConfig"), summary?.get("xp.total"))
        : null;
    const keys = entry ? Object.values(groups(user?.data())) : [];
    if (!keys.every(validId)) return invalid("users.school/classId");
    const stale = (priorGroups ?? []).filter((prior: string) => !keys.includes(prior));
    const plan = {
      action: entry ? "upsert" : id ? "remove" : "skip",
      groupWrites: keys.length,
      groupDeletes: stale.length,
    } as const;
    if (!apply) return plan;
    const bucket = (key: string) => db.collection("boardGroups").doc(key).collection("entries");
    for (const prior of stale) tx.delete(bucket(prior).doc(id));
    if (!entry) {
      if (id) {
        tx.delete(board.doc(id));
        tx.delete(key);
      }
      return plan;
    }
    const target = id ? board.doc(id) : board.doc();
    tx.set(key, { id: target.id, groups: keys });
    for (const group of keys) tx.set(bucket(group).doc(target.id), entry);
    tx.set(target, entry);
    return plan;
  });
}
