import {
  collection,
  doc,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { BANK_VERSION, questionBank } from "@/learning/questionBank/all";
import type { Difficulty, SubtopicId } from "@/learning/questionBank/types";
import { gradeSession, type Attempt } from "@/learning/progression/verify";
import type { Outcome } from "@/learning/assessment/practice";

export type Kind = "remedial" | "pengayaan";
export type Stage = "awal" | "akhir" | "pengayaan";
export interface SchoolTask {
  kind: Kind;
  subtopic: SubtopicId;
  difficulty: Difficulty;
  before: string[];
  after: string[];
  due: Timestamp;
  status: "open" | "closed";
  bankVersion: number;
}
export type Task = SchoolTask & { id: string };
export type Results = Partial<Record<Stage, Outcome[]>>;
const tasks = (uid: string) => collection(requireFirebase().db, "schoolAssignments", uid, "tasks");
const task = (uid: string, id: string) => doc(tasks(uid), id);
export function makeTask(
  kind: Kind,
  subtopic: SubtopicId,
  difficulty: Difficulty,
  due: Date,
): SchoolTask {
  const pool = questionBank.filter((q) => q.subtopic === subtopic && q.difficulty === difficulty);
  // Bentuk A dan B mencakup varian indeks berdekatan, dengan ID yang berbeda.
  const paired = [0, 5, 10, 15, 20];
  if (pool.length !== 25 || !Number.isFinite(+due) || due.getTime() <= Date.now())
    throw Error("Pilih tenggat mendatang dan subbab yang tersedia.");
  return {
    kind,
    subtopic,
    difficulty,
    due: Timestamp.fromDate(due),
    status: "open",
    bankVersion: BANK_VERSION,
    before: kind === "remedial" ? paired.map((i) => pool[i]!.id) : [],
    after: paired.map((i) => pool[i + 1]!.id),
  };
}
export async function publishTask(uid: string, id: string, data: SchoolTask) {
  const ref = task(uid, id);
  await runTransaction(ref.firestore, async (tx) => {
    if (!(await tx.get(ref)).exists()) tx.set(ref, { ...data, createdAt: serverTimestamp() });
  });
}
export const closeTask = (uid: string, id: string) =>
  updateDoc(task(uid, id), { status: "closed" });
export async function listTasks(uid: string): Promise<Task[]> {
  return (
    await getDocsFromServer(query(tasks(uid), orderBy("createdAt", "desc"), limit(50)))
  ).docs.map((d) => ({ ...(d.data() as SchoolTask), id: d.id }));
}
export async function listResults(uid: string, id: string): Promise<Results> {
  return Object.fromEntries(
    (await getDocsFromServer(collection(task(uid, id), "attempts"))).docs.map((d) => [
      d.id,
      d.get("outcomes"),
    ]),
  );
}
export async function saveTaskAttempt(uid: string, id: string, stage: Stage, attempt: Attempt) {
  const graded = gradeSession(attempt);
  const ref = task(uid, id),
    result = doc(collection(ref, "attempts"), stage);
  await runTransaction(ref.firestore, async (tx) => {
    const current = (await tx.get(ref)).data() as SchoolTask | undefined;
    if ((await tx.get(result)).exists()) return;
    const ids = stage === "awal" ? current?.before : current?.after;
    if (
      !ids ||
      ids.length !== graded.questionIds.length ||
      !ids.every((q) => graded.questionIds.includes(q))
    )
      throw Error("Paket soal tidak cocok.");
    tx.set(result, {
      outcomes: ids.map((q) => graded.outcomes[graded.questionIds.indexOf(q)]!),
      createdAt: serverTimestamp(),
      source: "client-spark",
    });
  });
}
export function resultScore(results: Results, stage: Stage) {
  return results[stage]?.filter((o) => o === "correct").length;
}
