import { randomInt } from "node:crypto";
import { HttpsError } from "firebase-functions/v2/https";

export const STUDENT_EMAIL_DOMAIN = "siswa.mathverse.app";
const USERNAME_RE = /^[a-z][a-z0-9_]{2,15}$/;
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // tanpa I, L, O, 0, 1
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const usernameToEmail = (u: string) => `${u}@${STUDENT_EMAIL_DOMAIN}`;

export function generateCode(length = 8): string {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

const bad = (msg: string) => new HttpsError("invalid-argument", msg);

export function str(v: unknown, field: string, max: number, min = 1): string {
  if (typeof v !== "string") throw bad(`${field} wajib berupa teks.`);
  const s = v.trim();
  if (s.length < min || s.length > max) throw bad(`${field} harus ${min}-${max} karakter.`);
  return s;
}
export const assertUsername = (v: unknown) => {
  const s = str(v, "Username", 16, 3).toLowerCase();
  if (!USERNAME_RE.test(s)) throw bad("Username: huruf kecil, angka, garis bawah; diawali huruf.");
  return s;
};
export const assertNickname = (v: unknown) => str(v, "Nama panggilan", 12, 2);
export const assertPassword = (v: unknown) => {
  if (typeof v !== "string" || v.length < 8 || v.length > 64) {
    throw bad("Kata sandi harus 8-64 karakter.");
  }
  return v;
};
export const assertCode = (v: unknown) => {
  const s = str(v, "Kode aktivasi", 8, 8).toUpperCase();
  if (![...s].every((c) => CODE_ALPHABET.includes(c))) throw bad("Kode aktivasi tidak valid.");
  return s;
};
export const assertEmail = (v: unknown) => {
  const s = str(v, "Email", 120, 5).toLowerCase();
  if (!EMAIL_RE.test(s)) throw bad("Format email tidak valid.");
  return s;
};
