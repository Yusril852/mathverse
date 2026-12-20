import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { getFirebase, requireFirebase } from "./app";

export function onAuthChange(callback: (user: User | null) => void): () => void {
  const fb = getFirebase();
  if (!fb) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(fb.auth, callback);
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(requireFirebase().auth, email, password);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(requireFirebase().auth);
}
