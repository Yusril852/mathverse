import { FirebaseError } from "firebase/app";
import { doc, getDoc } from "firebase/firestore";
import { missingEnvKeys } from "@/config/env";
import { getFirebase } from "./app";

export interface HealthReport {
  configured: boolean;
  firestore: "ok" | "unreachable" | "skipped";
  detail: string;
}

/**
 * Tes koneksi: membaca dokumen _health/ping.
 * "permission-denied" berarti server Firestore terjangkau (aturan keamanan menolak, itu benar).
 */
export async function checkFirebase(timeoutMs = 8000): Promise<HealthReport> {
  const fb = getFirebase();
  if (!fb) {
    return {
      configured: false,
      firestore: "skipped",
      detail: `Env belum lengkap: ${missingEnvKeys.join(", ")}`,
    };
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
  });
  try {
    await Promise.race([getDoc(doc(fb.db, "_health", "ping")), timeout]);
    return { configured: true, firestore: "ok", detail: "Firestore terjangkau." };
  } catch (err) {
    if (err instanceof FirebaseError && err.code === "permission-denied") {
      return {
        configured: true,
        firestore: "ok",
        detail: "Firestore terjangkau (aturan keamanan aktif).",
      };
    }
    const msg = err instanceof Error ? err.message : String(err);
    return { configured: true, firestore: "unreachable", detail: `Gagal terhubung: ${msg}` };
  } finally {
    clearTimeout(timer);
  }
}
