import { FirebaseError } from "firebase/app";

const MESSAGES: Record<string, string> = {
  "auth/popup-closed-by-user": "Jendela masuk ditutup sebelum selesai.",
  "auth/cancelled-popup-request": "Jendela masuk ditutup sebelum selesai.",
  "auth/popup-blocked": "Popup diblokir browser. Coba lagi.",
  "auth/user-disabled": "Akun Google ini diblokir di Firebase. Hubungi admin.",
  "auth/network-request-failed": "Tidak ada koneksi internet.",
  "auth/unauthorized-domain": "Domain ini belum diizinkan di Firebase Auth (Authorized domains).",
  "auth/operation-not-allowed": "Google Sign-In belum diaktifkan di Firebase Console.",
  "permission-denied": "Tidak punya izin untuk aksi ini (cek firestore.rules sudah di-deploy).",
  unavailable: "Firestore tidak terjangkau. Cek koneksi.",
};

export function errorMessage(e: unknown): string {
  if (e instanceof FirebaseError) return MESSAGES[e.code] ?? `Galat Firebase (${e.code}).`;
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}

/** Galat yang sengaja diabaikan (pengguna menutup popup). */
export const isSilentAuthError = (e: unknown) =>
  e instanceof FirebaseError &&
  (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request");
