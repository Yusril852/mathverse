import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import {
  emulatorOffset,
  emulatorsEnabled,
  firebaseConfig,
  isFirebaseConfigured,
} from "@/config/env";

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cached: FirebaseServices | null = null;

/** Mengembalikan null bila env Firebase belum lengkap, supaya app tetap bisa dibuka. */
export function getFirebase(): FirebaseServices | null {
  if (!isFirebaseConfigured) return null;
  if (cached) return cached;
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (emulatorsEnabled) {
    connectAuthEmulator(auth, "http://127.0.0.1:" + (9199 + emulatorOffset), {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, "127.0.0.1", 8180 + emulatorOffset);
  }
  cached = { app, auth, db };
  return cached;
}

export function requireFirebase(): FirebaseServices {
  const fb = getFirebase();
  if (!fb) throw new Error("Firebase belum dikonfigurasi. Isi .env.local dari .env.example.");
  return fb;
}
