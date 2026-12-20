import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { SMPN3, type ClassId } from "@/school/constants";
import type { RosterDoc } from "@/types";

const ref = () => doc(requireFirebase().db, COLLECTIONS.schoolRosters, SMPN3.rosterDocId);

export async function getRoster(): Promise<RosterDoc | null> {
  const s = await getDoc(ref());
  return s.exists() ? (s.data() as RosterDoc) : null;
}

export async function saveRoster(classes: Record<ClassId, string[]>): Promise<void> {
  await setDoc(ref(), {
    schoolName: SMPN3.name,
    academicYear: SMPN3.academicYear,
    classes,
    updatedAt: serverTimestamp(),
  });
}
