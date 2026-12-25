import { getFirestore, type DocumentData } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { BOARD_SIZE, publicEntry } from "@/learning/progression/leaderboard";

const clean = (v: unknown) =>
  typeof v === "string" ? v.trim().replace(/\s+/g, " ").toUpperCase() : "";
export function groups(user?: DocumentData) {
  const school = clean(user?.school),
    room = clean(user?.classId)
      .replace(/^KELAS\s+/, "")
      .replace(/\s/g, "");
  if (!school || !room) return {};
  const grade = room.match(/^(\d+|VIII|VII|IX)/)?.[0] ?? "7";
  const year = ({ VII: "7", VIII: "8", IX: "9" } as Record<string, string>)[grade] ?? grade;
  const key = (...parts: string[]) =>
    Buffer.from(JSON.stringify([school, ...parts])).toString("base64url");
  return { school: key(), grade: key("grade", year), room: key("room", room) };
}
export const scopedBoard = onCall(
  { region: "asia-southeast2", maxInstances: 10 },
  async ({ auth, data }) => {
    if (!auth || auth.token.firebase.sign_in_provider === "anonymous")
      throw new HttpsError("unauthenticated", "Silakan masuk.");
    const scope = data?.scope;
    if (scope !== "school" && scope !== "grade" && scope !== "room")
      throw new HttpsError("invalid-argument", "Cakupan tidak valid.");
    const db = getFirestore();
    const [account, config] = await db.getAll(
      db.collection("users").doc(auth.uid),
      db.doc("settings/leaderboard"),
    );
    const user = account?.data();
    if (user?.role !== "student" || user.isActive !== true || user.onboardingCompleted !== true)
      throw new HttpsError("permission-denied", "Akun tidak aktif.");
    if (config?.exists && config.get("enabled") !== true) return null;
    const key = groups(user)[scope as "school" | "grade" | "room"];
    if (!key) return [];
    const page = await db
      .collection("boardGroups")
      .doc(key)
      .collection("entries")
      .orderBy("xp", "desc")
      .limit(BOARD_SIZE)
      .get();
    return page.docs.flatMap((row) => {
      const entry = publicEntry(row.get("publicUsername"), row.get("avatar"), row.get("xp"));
      return entry ? [entry] : [];
    });
  },
);
