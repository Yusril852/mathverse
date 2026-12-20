import { CLASS_IDS, isClassId, type ClassId } from "./constants";
import type { UserProfile } from "@/types";

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
export const identityKey = (u: Pick<UserProfile, "school" | "classId" | "fullName">) =>
  [u.school, u.classId, u.fullName].map(norm).join("|");

/** UID akun aktif yang memiliki kunci (sekolah + kelas + nama) sama dengan akun aktif lain. */
export function findDuplicateUids(students: readonly UserProfile[]): Set<string> {
  const groups = new Map<string, string[]>();
  for (const s of students) {
    if (s.isActive === false) continue;
    const k = identityKey(s);
    groups.set(k, [...(groups.get(k) ?? []), s.uid]);
  }
  const dup = new Set<string>();
  for (const uids of groups.values()) if (uids.length > 1) uids.forEach((u) => dup.add(u));
  return dup;
}

export function countPerClass(students: readonly UserProfile[]) {
  const perClass = Object.fromEntries(CLASS_IDS.map((c) => [c, 0])) as Record<ClassId, number>;
  let other = 0;
  for (const s of students) {
    if (s.schoolType === "smpn3kaliwungu" && isClassId(s.classId)) perClass[s.classId]++;
    else other++;
  }
  return { perClass, other };
}
