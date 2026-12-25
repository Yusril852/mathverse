import { boardGroups } from "./boardData";
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { BOARD_SIZE, publicEntry, rankEntries } from "@/learning/progression/leaderboard";

const settings = () => doc(requireFirebase().db, "settings", COLLECTIONS.leaderboard);
export const setBoardEnabled = (enabled: boolean) => setDoc(settings(), { enabled });
export const scopes = { all: "Semua", room: "Kelas", grade: "Angkatan", school: "Sekolah" };
export type Scope = keyof typeof scopes;
export async function loadBoard(scope: Scope = "all") {
  const { db, auth } = requireFirebase();
  const config = await getDocFromServer(settings());
  if (config.exists() && config.get("enabled") !== true) return null;
  const filters = [where("visible", "==", true)];
  if (scope !== "all") {
    if (!auth.currentUser) throw new Error("Silakan masuk kembali");
    const user = (await getDocFromServer(doc(db, "users", auth.currentUser.uid))).data();
    if (!user) return [];
    filters.push(where(scope, "==", (await boardGroups(user))[scope]));
  }
  const rows = await getDocsFromServer(
    query(
      collection(db, COLLECTIONS.leaderboard),
      ...filters,
      orderBy("xp", "desc"),
      limit(BOARD_SIZE),
    ),
  );
  return rankEntries(
    rows.docs.flatMap((row) => {
      const entry = publicEntry(row.get("publicUsername"), row.get("avatar"), row.get("xp"));
      return entry ? [entry] : [];
    }),
  );
}
