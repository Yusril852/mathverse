import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import type { ClassDoc, InviteDoc, UserProfile } from "@/types";

const db = () => requireFirebase().db;
const toClass = (id: string, d: object) => ({ ...d, id }) as ClassDoc;

/** Guru: hanya kelas yang namanya tercantum di teacherIds (diperiksa juga oleh Security Rules). */
export async function listClassesForTeacher(uid: string): Promise<ClassDoc[]> {
  const q = query(
    collection(db(), COLLECTIONS.classes),
    where("teacherIds", "array-contains", uid),
  );
  return (await getDocs(q)).docs.map((d) => toClass(d.id, d.data()));
}

export async function listClassesForSchool(schoolId: string): Promise<ClassDoc[]> {
  const q = query(collection(db(), COLLECTIONS.classes), where("schoolId", "==", schoolId));
  return (await getDocs(q)).docs.map((d) => toClass(d.id, d.data()));
}

export async function getClass(id: string): Promise<ClassDoc | null> {
  const s = await getDoc(doc(db(), COLLECTIONS.classes, id));
  return s.exists() ? toClass(s.id, s.data()) : null;
}

export async function createClass(i: { schoolId: string; name: string; academicYear: string }) {
  await addDoc(collection(db(), COLLECTIONS.classes), {
    schoolId: i.schoolId,
    name: i.name.trim(),
    academicYear: i.academicYear.trim(),
    teacherIds: [],
    isActive: true,
    createdAt: serverTimestamp(),
  });
}

export async function setClassTeachers(classId: string, teacherIds: string[]) {
  await updateDoc(doc(db(), COLLECTIONS.classes, classId), { teacherIds });
}

/** Query memuat schoolId dan classId agar Security Rules dapat membuktikan izin akses. */
export async function listStudents(schoolId: string, classId: string): Promise<UserProfile[]> {
  const q = query(
    collection(db(), COLLECTIONS.users),
    where("schoolId", "==", schoolId),
    where("classId", "==", classId),
  );
  return (await getDocs(q)).docs.map((d) => d.data() as UserProfile);
}

export async function listTeachers(schoolId: string): Promise<UserProfile[]> {
  const q = query(
    collection(db(), COLLECTIONS.users),
    where("schoolId", "==", schoolId),
    where("role", "==", "teacher"),
  );
  return (await getDocs(q)).docs.map((d) => d.data() as UserProfile);
}

export async function listOpenInvites(schoolId: string, classId: string): Promise<InviteDoc[]> {
  const q = query(
    collection(db(), COLLECTIONS.studentInvites),
    where("schoolId", "==", schoolId),
    where("classId", "==", classId),
    where("used", "==", false),
  );
  return (await getDocs(q)).docs.map((d) => d.data() as InviteDoc);
}

export async function listChildren(guardianUid: string): Promise<UserProfile[]> {
  const q = query(
    collection(db(), COLLECTIONS.users),
    where("guardianUids", "array-contains", guardianUid),
  );
  return (await getDocs(q)).docs.map((d) => d.data() as UserProfile);
}
