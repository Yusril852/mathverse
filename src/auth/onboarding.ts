import { classLabel, isClassId, SMPN3 } from "@/school/constants";
import type { AvatarConfig, SchoolType } from "@/types";

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  preset: "explorer",
  skin: "#f1c27d",
  shirt: "#22d3ee",
};

export interface OnboardingInput {
  schoolType: SchoolType;
  /** Nama sekolah manual, hanya dipakai bila schoolType = "other". */
  schoolName: string;
  classId: string;
  fullName: string;
  /** true bila nama diketik manual (tidak dipilih dari roster). */
  isUnlistedName: boolean;
}

export const cleanText = (s: string) => s.replace(/\s+/g, " ").trim();

export function schoolOf(i: Pick<OnboardingInput, "schoolType" | "schoolName">): string {
  return i.schoolType === "smpn3kaliwungu" ? SMPN3.name : cleanText(i.schoolName);
}

/** Mengembalikan pesan galat, atau null bila valid. Batas ukuran mengikuti firestore.rules. */
export function validateOnboarding(i: OnboardingInput): string | null {
  if (schoolOf(i).length < 2) return "Isi nama sekolah.";
  const cls = cleanText(i.classId);
  if (i.schoolType === "smpn3kaliwungu" && !isClassId(cls))
    return `Pilih kelas (${classLabel("7A")} s.d. ${classLabel("7F")}).`;
  if (cls.length < 1 || cls.length > 20) return "Isi kelas (maks. 20 karakter).";
  const name = cleanText(i.fullName);
  if (name.length < 2) return "Isi nama lengkap.";
  if (name.length > 80) return "Nama lengkap maksimal 80 karakter.";
  return null;
}
