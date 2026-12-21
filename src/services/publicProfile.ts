import { doc, getDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import type { PublicProfile } from "@/types";

export async function getPublicProfile(uid: string): Promise<PublicProfile | null> {
  const s = await getDoc(doc(requireFirebase().db, COLLECTIONS.publicProfiles, uid));
  return s.exists() ? (s.data() as PublicProfile) : null;
}
