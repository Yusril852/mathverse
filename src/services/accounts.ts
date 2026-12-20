import { httpsCallable } from "firebase/functions";
import { requireFirebase } from "@/firebase/app";

async function call<I, O>(name: string, input: I): Promise<O> {
  const res = await httpsCallable<I, O>(requireFirebase().functions, name)(input);
  return res.data;
}

export const activateStudent = (i: {
  code: string;
  username: string;
  nickname: string;
  password: string;
}) => call<typeof i, { ok: boolean }>("activateStudent", i);

export const createStudentInvites = (i: { classId: string; labels: string[] }) =>
  call<typeof i, { invites: { code: string; label: string }[] }>("createStudentInvites", i);

export const createAccount = (i: {
  role: "teacher" | "schoolAdmin" | "guardian";
  email: string;
  displayName: string;
  studentUid?: string;
}) => call<typeof i, { uid: string; resetLink: string | null }>("createAccount", i);

export const setAccountActive = (i: { uid: string; isActive: boolean }) =>
  call<typeof i, { ok: boolean }>("setAccountActive", i);

export const resetStudentPassword = (i: { uid: string; newPassword: string }) =>
  call<typeof i, { ok: boolean }>("resetStudentPassword", i);
