import { isPublicUsername } from "@/auth/publicUsername";
import { publicAvatar } from "@/learning/progression/leaderboard";
import { Bytes, type DocumentData } from "firebase/firestore";

async function digest(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Bytes.fromUint8Array(new Uint8Array(bytes));
}

// Kunci yang sama dihitung oleh rules dari identitas privat. Jangan salin nama sekolah ke papan.
export async function boardGroups(user: DocumentData) {
  const school = user.school.toUpperCase();
  const room = user.classId
    .toUpperCase()
    .replace(/^KELAS +/, "")
    .replaceAll(" ", "");
  const grade = /^(8|VIII)/.test(room) ? "8" : /^(9|IX)/.test(room) ? "9" : "7";
  return {
    school: await digest(school),
    grade: await digest(school + ":" + grade),
    room: await digest(school + ":" + room),
  };
}

export async function boardRow(user: DocumentData, profile: DocumentData, xp: number) {
  const publicUsername = user.publicUsername;
  if (!isPublicUsername(publicUsername) || profile.publicUsername !== publicUsername)
    throw new Error("Profil publik tidak cocok");
  return {
    publicUsername,
    avatar: publicAvatar(profile.avatarConfig),
    xp,
    visible: user.isActive && xp > 0,
    ...(await boardGroups(user)),
  };
}
