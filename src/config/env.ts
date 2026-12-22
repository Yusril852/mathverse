/** Satu-satunya tempat membaca import.meta.env. Modul lain wajib impor dari sini. */
const REQUIRED_KEYS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

export type RequiredEnvKey = (typeof REQUIRED_KEYS)[number];

const raw = import.meta.env as Record<string, string | undefined>;

export const missingEnvKeys: RequiredEnvKey[] = REQUIRED_KEYS.filter((k) => !raw[k]?.trim());
export const isFirebaseConfigured = missingEnvKeys.length === 0;
export const emulatorsEnabled = raw.VITE_USE_FIREBASE_EMULATORS === "true";

/** URL Realtime Database. Kosong berarti kehadiran multiplayer mati (Hub tetap jalan sendirian). */
export const databaseURL = raw.VITE_FIREBASE_DATABASE_URL?.trim() ?? "";
export const isPresenceConfigured =
  isFirebaseConfigured && (databaseURL !== "" || emulatorsEnabled);

export const firebaseConfig = {
  apiKey: raw.VITE_FIREBASE_API_KEY ?? "",
  authDomain: raw.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: raw.VITE_FIREBASE_PROJECT_ID ?? "",
  storageBucket: raw.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: raw.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: raw.VITE_FIREBASE_APP_ID ?? "",
  ...(databaseURL ? { databaseURL } : {}),
};
