import type { ClassId } from "@/school/constants";

export type Role = "admin" | "student";
export type SchoolType = "smpn3kaliwungu" | "other";

/** Dokumen privat users/{uid}. Hanya pemilik dan admin yang bisa membaca. */
export interface UserProfile {
  uid: string;
  email: string;
  role: Role;
  school: string;
  schoolType: SchoolType;
  classId: string;
  fullName: string;
  isUnlistedName: boolean;
  publicUsername: string;
  isActive: boolean;
  onboardingCompleted: boolean;
}

export interface AvatarConfig {
  preset: string;
  skin: string;
  shirt: string;
}

/** Dokumen publik publicProfiles/{uid}. DILARANG berisi email, nama asli, sekolah, kelas. */
export interface PublicProfile {
  uid: string;
  publicUsername: string;
  avatarConfig: AvatarConfig;
}

export interface RosterDoc {
  schoolName: string;
  academicYear: string;
  classes: Partial<Record<ClassId, string[]>>;
}
