import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  runTransaction,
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

import { boardRow } from "./boardData";
import { getPendingPilotInvitation } from "./pilotInvitations";

const db = () => requireFirebase().db;

/** Siswa: simpan identitas privat dan profil publik secara atomik. Mengembalikan publicUsername. */
export async function completeOnboarding(user: User, input: OnboardingInput): Promise<string> {
  const err = validateOnboarding(input);
  if (err) throw new Error(err);
  if (!user.email || !user.emailVerified)
    throw new Error("Masuk dengan akun Google beremail terverifikasi yang disetujui admin.");
  const invitation = await getPendingPilotInvitation(user.email);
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
  batch.update(invitation, { claimedUid: user.uid });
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
  await updateStudent(uid, {
    school: cleanText(p.school),
    schoolType: p.schoolType,
    classId: cleanText(p.classId),
    fullName: cleanText(p.fullName),
    isUnlistedName: p.isUnlistedName,
    updatedAt: serverTimestamp(),
  });
}

export async function setStudentActive(
  uid: string,
  isActive: boolean,
  lockDeletion = false,
): Promise<void> {
  if (lockDeletion && isActive) throw Error("Kunci penghapusan harus menonaktifkan akun.");
  await updateStudent(uid, { isActive, updatedAt: serverTimestamp() }, lockDeletion);
}

// Perubahan identitas dan status tidak menunggu siswa masuk lagi.
async function updateStudent(uid: string, patch: Record<string, unknown>, lockDeletion = false) {
  const store = db();
  await runTransaction(store, async (tx) => {
    const account = doc(store, "users", uid);
    const profile = doc(store, "publicProfiles", uid);
    const board = doc(store, "leaderboard", uid);
    const existing = await tx.get(board);
    if (existing.exists()) {
      const user = { ...(await tx.get(account)).data(), ...patch };
      const identity = { ...(await tx.get(profile)).data(), publicUsername: user.publicUsername };
      tx.set(board, await boardRow(user, identity, existing.get("xp")));
    }
    tx.update(account, patch);
    if (lockDeletion)
      tx.set(doc(store, "privacyDeletions", uid), {
        status: "locked",
        updatedAt: serverTimestamp(),
      });
    if (patch.publicUsername)
      tx.set(
        profile,
        { uid, publicUsername: patch.publicUsername, updatedAt: serverTimestamp() },
        { merge: true },
      );
  });
}

export async function rerollPublicUsername(uid: string): Promise<string> {
  const publicUsername = generatePublicUsername(uid);
  await updateStudent(uid, { publicUsername, updatedAt: serverTimestamp() });
  return publicUsername;
}
