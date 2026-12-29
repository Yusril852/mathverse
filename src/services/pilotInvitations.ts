import { doc, getDocFromServer, runTransaction, serverTimestamp } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";

export const normalizePilotEmail = (email: string) => email.trim().toLowerCase();

export async function issuePilotInvitation(studentReference: string, approvedEmail: string) {
  const studentKey = studentReference.trim().toLowerCase();
  const email = normalizePilotEmail(approvedEmail);
  if (!/^[a-z0-9][a-z0-9_-]{2,63}$/.test(studentKey))
    throw new Error("Gunakan ID siswa dari catatan sekolah (3–64 huruf, angka, - atau _).");
  if (email.length > 254 || !/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(email))
    throw new Error("Masukkan alamat email yang sah.");

  const { db } = requireFirebase();
  const student = doc(db, COLLECTIONS.pilotStudents, studentKey);
  const invitation = doc(db, COLLECTIONS.pilotInvitations, email);
  await runTransaction(db, async (tx) => {
    const [studentDoc, invitationDoc] = await Promise.all([tx.get(student), tx.get(invitation)]);
    if (studentDoc.exists()) throw new Error("ID siswa ini sudah memiliki undangan.");
    if (invitationDoc.exists()) throw new Error("Email ini sudah memiliki undangan.");
    tx.set(student, { email });
    tx.set(invitation, { studentKey, claimedUid: null, createdAt: serverTimestamp() });
  });
}

export async function getPendingPilotInvitation(email: string) {
  const { db } = requireFirebase();
  const invitation = doc(db, COLLECTIONS.pilotInvitations, normalizePilotEmail(email));
  const record = await getDocFromServer(invitation);
  if (!record.exists()) throw new Error("Undangan belum tersedia untuk email ini. Hubungi admin.");
  if (record.get("claimedUid") !== null)
    throw new Error("Undangan sudah digunakan. Hubungi admin untuk pemeriksaan akun.");
  return invitation;
}
