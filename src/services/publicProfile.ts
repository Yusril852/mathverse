import { doc, getDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import type { PublicProfile } from "@/types";

export async function getPublicProfile(uid: string): Promise<PublicProfile | null> {
  const s = await getDoc(doc(requireFirebase().db, COLLECTIONS.publicProfiles, uid));
  if (!s.exists()) return null;
  const profile = s.data() as PublicProfile;
  // Dokumen lama dapat menyimpan avatarConfig: null sesuai rules pilot.
  return { ...profile, avatarConfig: profile.avatarConfig ?? DEFAULT_AVATAR_CONFIG };
}
