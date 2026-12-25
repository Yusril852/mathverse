import { httpsCallable } from "firebase/functions";
import { xpFunctions } from "./xp";
import type { Entry } from "@/learning/progression/leaderboard";
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { BOARD_SIZE, publicEntry, rankEntries } from "@/learning/progression/leaderboard";

const settings = () => doc(requireFirebase().db, "settings", COLLECTIONS.leaderboard);
export const setBoardEnabled = (enabled: boolean) => setDoc(settings(), { enabled });
export const scopes = { all: "Semua", room: "Kelas", grade: "Angkatan", school: "Sekolah" };
export type Scope = keyof typeof scopes;
export async function loadBoard(scope: Scope = "all") {
  if (scope !== "all") {
    const result = await httpsCallable<{ scope: Scope }, Entry[] | null>(
      xpFunctions(),
      "scopedBoard",
    )({ scope });
    return result.data === null ? null : rankEntries(result.data);
  }
  const config = await getDocFromServer(settings());
  if (config.exists() && config.get("enabled") !== true) return null;
  const rows = await getDocsFromServer(
    query(
      collection(requireFirebase().db, COLLECTIONS.leaderboard),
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
