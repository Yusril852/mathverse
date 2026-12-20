import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  DEFAULT_AVATAR_CONFIG,
  cleanText,
  schoolOf,
  validateOnboarding,
  type OnboardingInput,
} from "@/auth/onboarding";
import { generatePublicUsername } from "@/auth/publicUsername";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import type { SchoolType, UserProfile } from "@/types";

const db = () => requireFirebase().db;

/** Siswa: simpan identitas privat dan profil publik secara atomik. Mengembalikan publicUsername. */
export async function completeOnboarding(user: User, input: OnboardingInput): Promise<string> {
  const err = validateOnboarding(input);
  if (err) throw new Error(err);
  if (!user.email) throw new Error("Akun Google tidak memiliki email.");
  const publicUsername = generatePublicUsername(user.uid);
  const batch = writeBatch(db());
  batch.set(doc(db(), COLLECTIONS.users, user.uid), {
    uid: user.uid,
    email: user.email,
    role: "student",
    school: schoolOf(input),
    schoolType: input.schoolType,
    classId: cleanText(input.classId),
    fullName: cleanText(input.fullName),
    isUnlistedName: input.isUnlistedName,
    publicUsername,
    isActive: true,
    onboardingCompleted: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db(), COLLECTIONS.publicProfiles, user.uid), {
    uid: user.uid,
    publicUsername,
    avatarConfig: DEFAULT_AVATAR_CONFIG,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
  return publicUsername;
}

/** Admin: pastikan dokumen profil minimal ada. Rules mengizinkan hanya untuk email admin terverifikasi. */
export async function ensureAdminProfile(user: User): Promise<void> {
  await setDoc(doc(db(), COLLECTIONS.users, user.uid), {
    uid: user.uid,
    email: user.email ?? "",
    role: "admin",
    isActive: true,
    onboardingCompleted: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Admin: baca semua siswa (satu kali, tanpa listener, hemat kuota Spark). */
export async function listStudents(): Promise<UserProfile[]> {
  const q = query(collection(db(), COLLECTIONS.users), where("role", "==", "student"));
  return (await getDocs(q)).docs.map((d) => d.data() as UserProfile);
}

export interface IdentityPatch {
  school: string;
  schoolType: SchoolType;
  classId: string;
  fullName: string;
  isUnlistedName: boolean;
}

export async function updateStudentIdentity(uid: string, p: IdentityPatch): Promise<void> {
  await updateDoc(doc(db(), COLLECTIONS.users, uid), {
    school: cleanText(p.school),
    schoolType: p.schoolType,
    classId: cleanText(p.classId),
    fullName: cleanText(p.fullName),
    isUnlistedName: p.isUnlistedName,
    updatedAt: serverTimestamp(),
  });
}

export async function setStudentActive(uid: string, isActive: boolean): Promise<void> {
  await updateDoc(doc(db(), COLLECTIONS.users, uid), { isActive, updatedAt: serverTimestamp() });
}

/** Admin: ganti publicUsername di dua dokumen sekaligus. */
export async function rerollPublicUsername(uid: string): Promise<string> {
  const publicUsername = generatePublicUsername(uid);
  const batch = writeBatch(db());
  batch.update(doc(db(), COLLECTIONS.users, uid), { publicUsername, updatedAt: serverTimestamp() });
  batch.set(
    doc(db(), COLLECTIONS.publicProfiles, uid),
    { uid, publicUsername, updatedAt: serverTimestamp() },
    { merge: true },
  );
  await batch.commit();
  return publicUsername;
}
