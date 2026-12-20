// Membuat sekolah pertama dan satu akun admin sekolah (atau superAdmin).
// Pakai: GOOGLE_APPLICATION_CREDENTIALS=service-account.json node scripts/bootstrapAdmin.mjs \
//   <schoolId> "<Nama Sekolah>" <email> <password> [schoolAdmin|superAdmin]
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [schoolId, schoolName, email, password, role = "schoolAdmin"] = process.argv.slice(2);
if (!schoolId || !schoolName || !email || !password) {
  console.error("Argumen kurang. Lihat komentar di atas file.");
  process.exit(1);
}
initializeApp();
const db = getFirestore();
await db
  .doc(`schools/${schoolId}`)
  .set(
    { name: schoolName, isActive: true, createdAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
const user = await getAuth().createUser({ email, password, displayName: "Admin" });
await getAuth().setCustomUserClaims(user.uid, { role, schoolId });
await db.doc(`users/${user.uid}`).set({
  uid: user.uid,
  role,
  schoolId,
  nickname: "Admin",
  email,
  isActive: true,
  createdAt: FieldValue.serverTimestamp(),
});
console.log(`Selesai. uid=${user.uid} role=${role} school=${schoolId}`);
