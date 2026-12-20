import { randomBytes } from "node:crypto";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertCanManageClass,
  audit,
  authorizeForStudent,
  data,
  isAdmin,
  requireCaller,
  type Role,
} from "./guards.js";
import {
  assertCode,
  assertEmail,
  assertNickname,
  assertPassword,
  assertUsername,
  generateCode,
  str,
  usernameToEmail,
} from "./validation.js";

const INVITE_DAYS = 14;
const MAX_INVITES = 50;

/** Guru pengampu atau admin membuat kode aktivasi untuk siswa di kelas. */
export const createStudentInvites = onCall(async (req) => {
  const caller = requireCaller(req);
  const d = data(req);
  const classId = str(d["classId"], "Kelas", 60);
  const labels = Array.isArray(d["labels"]) ? (d["labels"] as unknown[]) : [];
  if (labels.length < 1 || labels.length > MAX_INVITES) {
    throw new HttpsError("invalid-argument", `Jumlah kode 1-${MAX_INVITES}.`);
  }
  const db = getFirestore();
  const cls = await assertCanManageClass(db, caller, classId);
  const expiresAt = Timestamp.fromMillis(Date.now() + INVITE_DAYS * 86400000);
  const batch = db.batch();
  const out: { code: string; label: string }[] = [];
  for (const raw of labels) {
    const label = typeof raw === "string" ? raw.trim().slice(0, 40) : "";
    const code = generateCode();
    batch.create(db.doc(`studentInvites/${code}`), {
      code,
      classId,
      schoolId: cls.schoolId,
      rosterLabel: label,
      used: false,
      createdBy: caller.uid,
      createdAt: FieldValue.serverTimestamp(),
      expiresAt,
    });
    out.push({ code, label });
  }
  await batch.commit();
  await audit(db, "invites.create", caller, { classId, count: out.length });
  return { invites: out };
});

/** Siswa mengaktifkan akun dengan kode. Tanpa login. */
export const activateStudent = onCall(async (req) => {
  const d = data(req);
  const code = assertCode(d["code"]);
  const username = assertUsername(d["username"]);
  const nickname = assertNickname(d["nickname"]);
  const password = assertPassword(d["password"]);
  const db = getFirestore();
  const auth = getAuth();
  const inviteRef = db.doc(`studentInvites/${code}`);

  const invalid = () =>
    new HttpsError("failed-precondition", "Kode tidak valid atau sudah dipakai.");
  const pre = await inviteRef.get();
  const pd = pre.data();
  if (!pd || pd["used"] || (pd["expiresAt"] as Timestamp).toMillis() < Date.now()) throw invalid();

  let uid: string;
  try {
    uid = (
      await auth.createUser({ email: usernameToEmail(username), password, displayName: nickname })
    ).uid;
  } catch (e) {
    if ((e as { code?: string }).code === "auth/email-already-exists") {
      throw new HttpsError("already-exists", "Username sudah dipakai. Coba yang lain.");
    }
    throw new HttpsError("internal", "Gagal membuat akun.");
  }
  try {
    await db.runTransaction(async (tx) => {
      const inv = (await tx.get(inviteRef)).data();
      if (!inv || inv["used"]) throw invalid();
      tx.update(inviteRef, { used: true, usedBy: uid, usedAt: FieldValue.serverTimestamp() });
      tx.set(db.doc(`users/${uid}`), {
        uid,
        role: "student",
        schoolId: inv["schoolId"],
        classId: inv["classId"],
        username,
        nickname,
        rosterLabel: inv["rosterLabel"] ?? "",
        guardianUids: [],
        isActive: true,
        createdAt: FieldValue.serverTimestamp(),
      });
    });
    const u = (await db.doc(`users/${uid}`).get()).data();
    await auth.setCustomUserClaims(uid, { role: "student", schoolId: u?.["schoolId"] });
  } catch (e) {
    await auth.deleteUser(uid).catch(() => undefined);
    await db
      .doc(`users/${uid}`)
      .delete()
      .catch(() => undefined);
    throw e;
  }
  return { ok: true };
});

type StaffRole = Extract<Role, "teacher" | "schoolAdmin" | "guardian">;

/** Membuat akun guru, admin sekolah, atau wali. Mengembalikan tautan atur sandi. */
export const createAccount = onCall(async (req) => {
  const caller = requireCaller(req);
  const d = data(req);
  const role = d["role"] as StaffRole;
  if (!["teacher", "schoolAdmin", "guardian"].includes(role)) {
    throw new HttpsError("invalid-argument", "Peran tidak valid.");
  }
  const email = assertEmail(d["email"]);
  const displayName = str(d["displayName"], "Nama", 40, 2);
  const db = getFirestore();
  const auth = getAuth();
  let schoolId = caller.schoolId;
  let studentUid = "";

  if (role === "guardian") {
    studentUid = str(d["studentUid"], "Siswa", 128);
    const student = await authorizeForStudent(db, caller, studentUid);
    schoolId = student.schoolId;
  } else {
    if (!isAdmin(caller)) throw new HttpsError("permission-denied", "Hanya admin.");
    if (caller.role === "superAdmin" && typeof d["schoolId"] === "string") schoolId = d["schoolId"];
  }

  let uid: string;
  let existing = false;
  try {
    uid = (
      await auth.createUser({ email, password: randomBytes(18).toString("base64url"), displayName })
    ).uid;
  } catch (e) {
    if ((e as { code?: string }).code !== "auth/email-already-exists" || role !== "guardian") {
      throw new HttpsError("already-exists", "Email sudah terdaftar.");
    }
    const found = await auth.getUserByEmail(email);
    const prof = (await db.doc(`users/${found.uid}`).get()).data();
    if (prof?.["role"] !== "guardian" || prof["schoolId"] !== schoolId) {
      throw new HttpsError("already-exists", "Email sudah dipakai akun lain.");
    }
    uid = found.uid;
    existing = true;
  }

  if (!existing) {
    await auth.setCustomUserClaims(uid, { role, schoolId });
    await db.doc(`users/${uid}`).set({
      uid,
      role,
      schoolId,
      nickname: displayName,
      email,
      isActive: true,
      childUids: role === "guardian" ? [studentUid] : [],
      createdAt: FieldValue.serverTimestamp(),
    });
  } else {
    await db.doc(`users/${uid}`).update({ childUids: FieldValue.arrayUnion(studentUid) });
  }
  if (role === "guardian") {
    await db.doc(`users/${studentUid}`).update({ guardianUids: FieldValue.arrayUnion(uid) });
  }
  await audit(db, "account.create", caller, { role, uid, existing });
  const resetLink = existing ? null : await auth.generatePasswordResetLink(email);
  return { uid, resetLink };
});

/** Aktif/nonaktifkan akun siswa (guru pengampu atau admin) atau akun lain (admin). */
export const setAccountActive = onCall(async (req) => {
  const caller = requireCaller(req);
  const d = data(req);
  const uid = str(d["uid"], "Akun", 128);
  const active = d["isActive"] === true;
  if (uid === caller.uid)
    throw new HttpsError("failed-precondition", "Tidak bisa mengubah akun sendiri.");
  const db = getFirestore();
  const target = (await db.doc(`users/${uid}`).get()).data();
  if (!target) throw new HttpsError("not-found", "Akun tidak ditemukan.");
  if (target["role"] === "student") await authorizeForStudent(db, caller, uid);
  else if (
    !isAdmin(caller) ||
    (caller.role !== "superAdmin" && target["schoolId"] !== caller.schoolId)
  ) {
    throw new HttpsError("permission-denied", "Tidak diizinkan.");
  }
  await getAuth().updateUser(uid, { disabled: !active });
  if (!active) await getAuth().revokeRefreshTokens(uid);
  await db.doc(`users/${uid}`).update({ isActive: active });
  await audit(db, "account.setActive", caller, { uid, active });
  return { ok: true };
});

/** Guru pengampu atau admin mengatur ulang kata sandi siswa. */
export const resetStudentPassword = onCall(async (req) => {
  const caller = requireCaller(req);
  const d = data(req);
  const uid = str(d["uid"], "Siswa", 128);
  const password = assertPassword(d["newPassword"]);
  const db = getFirestore();
  await authorizeForStudent(db, caller, uid);
  await getAuth().updateUser(uid, { password });
  await getAuth().revokeRefreshTokens(uid);
  await audit(db, "student.resetPassword", caller, { uid });
  return { ok: true };
});
