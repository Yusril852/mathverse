import { FirebaseError } from "firebase/app";

const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Username/email atau kata sandi salah.",
  "auth/wrong-password": "Username/email atau kata sandi salah.",
  "auth/user-not-found": "Username/email atau kata sandi salah.",
  "auth/user-disabled": "Akun ini dinonaktifkan. Hubungi guru atau admin.",
  "auth/too-many-requests": "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  "auth/network-request-failed": "Tidak ada koneksi internet.",
};

export function errorMessage(e: unknown): string {
  if (e instanceof FirebaseError) {
    const m = AUTH_MESSAGES[e.code];
    if (m) return m;
    if (e.code.startsWith("functions/")) return e.message;
    if (e.code === "permission-denied") return "Kamu tidak punya izin untuk ini.";
  }
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}
