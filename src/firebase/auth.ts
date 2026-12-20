import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { getFirebase, requireFirebase } from "./app";

export function onAuthChange(callback: (user: User | null) => void): () => void {
  const fb = getFirebase();
  if (!fb) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(fb.auth, callback);
}

function googleProvider(): GoogleAuthProvider {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return p;
}

/** Popup dulu; bila diblokir browser (mis. di HP), pindah ke redirect. */
export async function signInWithGoogle(): Promise<void> {
  const { auth } = requireFirebase();
  try {
    await signInWithPopup(auth, googleProvider());
  } catch (e) {
    if (e instanceof FirebaseError && e.code === "auth/popup-blocked") {
      await signInWithRedirect(auth, googleProvider());
      return;
    }
    throw e;
  }
}

/** Dipanggil sekali saat app dimuat agar galat dari alur redirect tidak hilang diam-diam. */
export async function consumeRedirectResult(): Promise<void> {
  const fb = getFirebase();
  if (fb) await getRedirectResult(fb.auth);
}

export async function signOutUser(): Promise<void> {
  await signOut(requireFirebase().auth);
}
