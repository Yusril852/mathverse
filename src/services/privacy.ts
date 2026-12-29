import {
  collection,
  doc,
  getCountFromServer,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  documentId,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentReference,
  type QueryDocumentSnapshot,
  type Query,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { setStudentActive } from "./users";
import { emulatorsEnabled, firebaseConfig } from "@/config/env";

const roots = [
  "users",
  "publicProfiles",
  "progressSummaries",
  "nexusStories",
  "playerProgress",
  "leaderboard",
  "inventory",
  "outfits",
] as const;
const db = () => requireFirebase().db;
const marker = (uid: string) => doc(db(), "privacyDeletions", uid);
const attempts = (uid: string, id: string) =>
  collection(db(), "schoolAssignments", uid, "tasks", id, "attempts");
const tasks = (uid: string) => collection(db(), "schoolAssignments", uid, "tasks");
const submissions = (uid: string) =>
  query(collection(db(), "submissions"), where("uid", "==", uid));
const count = async (q: Query) => (await getCountFromServer(q)).data().count;
export const privacyEnabled = emulatorsEnabled && firebaseConfig.projectId.startsWith("demo-");
function requireDemo() {
  if (!privacyEnabled) throw Error("Operasi penghapusan hanya aktif pada proyek demo emulator.");
}
export async function previewDeletion(uid: string) {
  if (!uid || uid.includes("/") || uid.length > 128) throw Error("UID tidak valid.");
  const rows = await Promise.all(
    roots.map(
      async (name) =>
        [name, (await getDocFromServer(doc(db(), name, uid))).exists() ? 1 : 0] as const,
    ),
  );
  const [history, assignments, record] = await Promise.all([
    count(submissions(uid)),
    count(tasks(uid)),
    getDocFromServer(marker(uid)),
  ]);
  let total = 0;
  let cursor: QueryDocumentSnapshot | undefined;
  for (;;) {
    const page = await getDocsFromServer(
      query(tasks(uid), orderBy(documentId()), ...(cursor ? [startAfter(cursor)] : []), limit(20)),
    );
    for (const item of page.docs) total += await count(attempts(uid, item.id));
    if (page.size < 20) break;
    cursor = page.docs.at(-1);
  }
  return {
    counts: {
      ...Object.fromEntries(rows),
      submissions: history,
      tasks: assignments,
      attempts: total,
    },
    status: record.data()?.status as "locked" | "firestore_done" | "closed" | undefined,
  };
}
export async function beginDeletion(uid: string, confirmation: string) {
  requireDemo();
  if (uid !== confirmation || !uid || uid.includes("/") || uid.length > 128)
    throw Error("Konfirmasi UID tidak cocok.");
  const current = await getDocFromServer(marker(uid));
  if (!current.exists()) await setStudentActive(uid, false, true);
}
async function deleteBatch(refs: DocumentReference[]) {
  if (!refs.length) return;
  const batch = writeBatch(db());
  for (const ref of refs) batch.delete(ref);
  await batch.commit();
}
export async function purgeStudent(uid: string, confirmation: string) {
  requireDemo();
  if (uid !== confirmation || !uid || uid.includes("/") || uid.length > 128)
    throw Error("Konfirmasi UID tidak cocok.");
  const state = (await getDocFromServer(marker(uid))).get("status");
  if (state === "closed" || state === "firestore_done") return;
  if (state !== "locked") throw Error("Kunci akun dahulu.");
  for (;;) {
    const page = await getDocsFromServer(query(submissions(uid), limit(100)));
    if (page.empty) break;
    await deleteBatch(page.docs.map((d) => d.ref));
  }
  for (;;) {
    const page = await getDocsFromServer(query(tasks(uid), limit(20)));
    if (page.empty) break;
    for (const task of page.docs) {
      for (;;) {
        const work = await getDocsFromServer(query(attempts(uid, task.id), limit(100)));
        if (work.empty) break;
        await deleteBatch(work.docs.map((d) => d.ref));
      }
      await deleteBatch([task.ref]);
    }
  }
  await deleteBatch(roots.map((name) => doc(db(), name, uid)));
  const result = await previewDeletion(uid);
  if (Object.values(result.counts).some(Boolean)) throw Error("Data masih ada. Jalankan kembali.");
  await updateDoc(marker(uid), { status: "firestore_done", updatedAt: serverTimestamp() });
}
export async function acknowledgeConsoleCleanup(uid: string, confirmation: string) {
  requireDemo();
  if (confirmation !== uid) throw Error("Konfirmasi UID tidak cocok.");
  const result = await previewDeletion(uid);
  if (result.status !== "firestore_done" || Object.values(result.counts).some(Boolean))
    throw Error("Verifikasi Firestore belum selesai.");
  await updateDoc(marker(uid), { status: "closed", updatedAt: serverTimestamp() });
}
