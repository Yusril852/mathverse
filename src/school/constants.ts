/** Master admin tunggal. Harus sama dengan isAdmin() di firestore.rules. */
export const ADMIN_EMAIL = "ysril852@gmail.com";

export const SMPN3 = {
  type: "smpn3kaliwungu",
  name: "SMP Negeri 3 Kaliwungu",
  academicYear: "2026/2027",
  rosterDocId: "smpn3kaliwungu",
} as const;

export const CLASS_IDS = ["7A", "7B", "7C", "7D", "7E", "7F"] as const;
export type ClassId = (typeof CLASS_IDS)[number];
export const CLASS_CAPACITY = 32;

export const isClassId = (v: string): v is ClassId => (CLASS_IDS as readonly string[]).includes(v);
export const classLabel = (id: string) => `Kelas ${id}`;
