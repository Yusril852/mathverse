import type { Firestore } from "firebase-admin/firestore";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";

export type Role = "superAdmin" | "schoolAdmin" | "teacher" | "student" | "guardian";
export interface Caller {
  uid: string;
  role: Role;
  schoolId: string;
}
export interface ClassData {
  schoolId: string;
  teacherIds: string[];
  isActive: boolean;
}
const ROLES: Role[] = ["superAdmin", "schoolAdmin", "teacher", "student", "guardian"];

export function requireCaller(req: CallableRequest<unknown>): Caller {
  const a = req.auth;
  if (!a) throw new HttpsError("unauthenticated", "Silakan masuk dulu.");
  const role = a.token["role"] as Role | undefined;
  const schoolId = a.token["schoolId"] as string | undefined;
  if (!role || !ROLES.includes(role) || !schoolId) {
    throw new HttpsError("permission-denied", "Akun belum memiliki peran.");
  }
  return { uid: a.uid, role, schoolId };
}

export const isAdmin = (c: Caller) => c.role === "schoolAdmin" || c.role === "superAdmin";

export function data(req: CallableRequest<unknown>): Record<string, unknown> {
  const d = req.data;
  if (typeof d !== "object" || d === null) throw new HttpsError("invalid-argument", "Data kosong.");
  return d as Record<string, unknown>;
}

/** Admin sekolah: kelas di sekolahnya. Guru: hanya kelas yang namanya ada di teacherIds. */
export async function assertCanManageClass(
  db: Firestore,
  caller: Caller,
  classId: string,
): Promise<ClassData> {
  const snap = await db.doc(`classes/${classId}`).get();
  if (!snap.exists) throw new HttpsError("not-found", "Kelas tidak ditemukan.");
  const cls = snap.data() as ClassData;
  if (caller.role === "superAdmin") return cls;
  if (cls.schoolId !== caller.schoolId) throw new HttpsError("permission-denied", "Beda sekolah.");
  if (caller.role === "schoolAdmin") return cls;
  if (caller.role === "teacher" && cls.teacherIds.includes(caller.uid)) return cls;
  throw new HttpsError("permission-denied", "Kamu bukan pengampu kelas ini.");
}

export interface StudentDoc {
  role: Role;
  schoolId: string;
  classId?: string;
}

/** Memastikan target adalah siswa yang boleh dikelola pemanggil. */
export async function authorizeForStudent(
  db: Firestore,
  caller: Caller,
  uid: string,
): Promise<StudentDoc> {
  const snap = await db.doc(`users/${uid}`).get();
  const u = snap.data() as StudentDoc | undefined;
  if (!u || u.role !== "student") throw new HttpsError("not-found", "Siswa tidak ditemukan.");
  if (!u.classId) throw new HttpsError("failed-precondition", "Siswa belum punya kelas.");
  await assertCanManageClass(db, caller, u.classId);
  return u;
}

export async function audit(
  db: Firestore,
  action: string,
  caller: Caller,
  details: Record<string, unknown>,
): Promise<void> {
  await db.collection("auditLogs").add({
    action,
    actorUid: caller.uid,
    schoolId: caller.schoolId,
    details,
    createdAt: new Date(),
  });
}
