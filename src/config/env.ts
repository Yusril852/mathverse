/** Satu-satunya tempat membaca import.meta.env. Modul lain wajib impor dari sini. */
const required = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
};

export type RequiredEnvKey = keyof typeof required;

export const missingEnvKeys = (Object.keys(required) as RequiredEnvKey[]).filter(
  (key) => !required[key]?.trim(),
);
export const isFirebaseConfigured = missingEnvKeys.length === 0;
export const emulatorsEnabled = import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";

/** URL Realtime Database. Kosong berarti kehadiran multiplayer mati (Hub tetap jalan sendirian). */
export const databaseURL = import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim() ?? "";
export const isPresenceConfigured =
  isFirebaseConfigured && (databaseURL !== "" || emulatorsEnabled);

export const firebaseConfig = {
  apiKey: required.VITE_FIREBASE_API_KEY ?? "",
  authDomain: required.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: required.VITE_FIREBASE_PROJECT_ID ?? "",
  storageBucket: required.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: required.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: required.VITE_FIREBASE_APP_ID ?? "",
  ...(databaseURL ? { databaseURL } : {}),
};
