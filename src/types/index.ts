export type Role = "superAdmin" | "schoolAdmin" | "teacher" | "student" | "guardian";

/** Profil di koleksi users/. Dibuat dan diubah (kecuali nickname) hanya oleh server. */
export interface UserProfile {
  uid: string;
  role: Role;
  schoolId: string;
  nickname: string;
  username?: string;
  email?: string;
  classId?: string;
  rosterLabel?: string;
  guardianUids?: string[];
  childUids?: string[];
  isActive: boolean;
}

export interface ClassDoc {
  id: string;
  schoolId: string;
  name: string;
  academicYear: string;
  teacherIds: string[];
  isActive: boolean;
}

export interface InviteDoc {
  code: string;
  rosterLabel: string;
  used: boolean;
}
