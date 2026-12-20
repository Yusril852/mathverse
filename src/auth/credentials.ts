/** Aturan kredensial. Harus sama dengan functions/src/validation.ts (server tetap memvalidasi ulang). */
export const STUDENT_EMAIL_DOMAIN = "siswa.mathverse.app";
const USERNAME_RE = /^[a-z][a-z0-9_]{2,15}$/;

export const normalizeUsername = (v: string) => v.trim().toLowerCase();
export const usernameToEmail = (username: string) => `${username}@${STUDENT_EMAIL_DOMAIN}`;

/** Mengembalikan pesan galat, atau null bila valid. */
export function validateUsername(v: string): string | null {
  return USERNAME_RE.test(normalizeUsername(v))
    ? null
    : "Username 3-16 karakter: huruf kecil, angka, garis bawah; diawali huruf.";
}
export function validateNickname(v: string): string | null {
  const n = v.trim().length;
  return n >= 2 && n <= 12 ? null : "Nama panggilan 2-12 karakter.";
}
export function validatePassword(v: string): string | null {
  return v.length >= 8 && v.length <= 64 ? null : "Kata sandi 8-64 karakter.";
}
export function validateActivationCode(v: string): string | null {
  return /^[A-HJ-NP-Z2-9]{8}$/.test(v.trim().toUpperCase()) ? null : "Kode aktivasi 8 karakter.";
}

/** Siswa masuk dengan username; guru, admin, wali dengan email. */
export function toLoginEmail(identifier: string, isStudent: boolean): string {
  const id = identifier.trim().toLowerCase();
  return isStudent ? usernameToEmail(id) : id;
}
