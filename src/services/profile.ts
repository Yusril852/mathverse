import { doc, onSnapshot, type Unsubscribe } from "firebase/firestore";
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
