import { doc, onSnapshot, serverTimestamp, updateDoc, type Unsubscribe } from "firebase/firestore";
import { validateNickname } from "@/auth/credentials";
import { COLLECTIONS } from "@/firebase/collections";
import { requireFirebase } from "@/firebase/app";
import type { UserProfile } from "@/types";

export function subscribeProfile(
  uid: string,
  onData: (p: UserProfile | null) => void,
  onError: (e: Error) => void,
): Unsubscribe {
  const { db } = requireFirebase();
  return onSnapshot(
    doc(db, COLLECTIONS.users, uid),
    (s) => onData(s.exists() ? (s.data() as UserProfile) : null),
    onError,
  );
}

export async function updateNickname(uid: string, nickname: string): Promise<void> {
  const err = validateNickname(nickname);
  if (err) throw new Error(err);
  const { db } = requireFirebase();
  await updateDoc(doc(db, COLLECTIONS.users, uid), {
    nickname: nickname.trim(),
    updatedAt: serverTimestamp(),
  });
}
