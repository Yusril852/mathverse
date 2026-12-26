import { doc, getDoc, setDoc } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { getPublicProfile } from "@/services/publicProfile";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { sanitize, type Look } from "./catalog";
export async function wardrobe(uid: string) {
  const db = requireFirebase().db;
  const [rights, look, profile] = await Promise.all([
    getDoc(doc(db, "inventory", uid)),
    getDoc(doc(db, "outfits", uid)),
    getPublicProfile(uid),
  ]);
  const ids = rights.data()?.items;
  const owned: string[] = Array.isArray(ids) ? ids : [];
  return {
    owned,
    look: sanitize(look.data() ?? {}, owned),
    avatar: profile?.avatarConfig ?? DEFAULT_AVATAR_CONFIG,
  };
}
export function save(uid: string, look: Look) {
  return setDoc(doc(requireFirebase().db, "outfits", uid), look);
}
