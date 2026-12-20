export type Role = "superAdmin" | "schoolAdmin" | "teacher" | "student" | "guardian";

/** Profil di koleksi users/. Dibuat dan diubah hanya oleh server. */
export interface UserProfile {
  uid: string;
  nickname: string;
  role: Role;
  schoolId: string;
  classId?: string;
  isActive: boolean;
  createdAt: number;
}
