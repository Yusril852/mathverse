/** Satu-satunya tempat membaca import.meta.env. Modul lain wajib impor dari sini. */
export const emulatorsEnabled =
  import.meta.env.MODE === "payments" || import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";
export const emulatorOffset = import.meta.env.VITE_CANDIDATE_PORTS === "true" ? 10000 : 0;
const demoProject = "demo-mathverse-payments";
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
export const isFirebaseConfigured = emulatorsEnabled || missingEnvKeys.length === 0;

/** URL Realtime Database. Kosong berarti kehadiran multiplayer mati (Hub tetap jalan sendirian). */
export const databaseURL = emulatorsEnabled
  ? ""
  : (import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim() ?? "");
export const isPresenceConfigured =
  isFirebaseConfigured && (databaseURL !== "" || emulatorsEnabled);

export const firebaseConfig = emulatorsEnabled
  ? {
      apiKey: "demo-payments",
      authDomain: demoProject + ".firebaseapp.com",
      projectId: demoProject,
      databaseURL: "https://" + demoProject + "-default-rtdb.firebaseio.com",
    }
  : {
      apiKey: required.VITE_FIREBASE_API_KEY ?? "",
      authDomain: required.VITE_FIREBASE_AUTH_DOMAIN ?? "",
      projectId: required.VITE_FIREBASE_PROJECT_ID ?? "",
      storageBucket: required.VITE_FIREBASE_STORAGE_BUCKET ?? "",
      messagingSenderId: required.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
      appId: required.VITE_FIREBASE_APP_ID ?? "",
      ...(databaseURL ? { databaseURL } : {}),
    };

const paymentMode = import.meta.env.MODE === "payments" || import.meta.env.MODE === "payments-qa";
export const showPaymentsSandbox = paymentMode && import.meta.env.VITE_PAYMENTS_SANDBOX === "true";
const workerOrigin = import.meta.env.VITE_PAYMENTS_WORKER_ORIGIN?.trim() ?? "";
export const sandboxWorkerOrigin = showPaymentsSandbox
  ? emulatorsEnabled && import.meta.env.MODE === "payments"
    ? !workerOrigin || workerOrigin === "http://127.0.0.1:8787"
      ? "http://127.0.0.1:8787"
      : null
    : /^mathverse-payments-qa(?:-[a-z0-9]+)?$/.test(firebaseConfig.projectId) &&
        /^https:\/\/mathverse-payments-qa-[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(workerOrigin)
      ? workerOrigin
      : null
  : null;

export const sandboxAvatarQa =
  !!sandboxWorkerOrigin && import.meta.env.VITE_PAYMENTS_QA_AVATAR === "true";
export const adultPaymentsQa = showPaymentsSandbox && import.meta.env.MODE === "payments-qa";
