import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { COLLECTIONS } from "@/firebase/collections";
import { parseSubmission, type SubmissionRow } from "@/learning/assessment/submissionView";

/** Batas baca per permintaan (kuota Spark). */
export const SUBMISSION_PAGE = 20;

export interface SubmissionPage {
  rows: SubmissionRow[];
  /** Null bila tidak ada halaman berikutnya. */
  cursor: QueryDocumentSnapshot | null;
}

/** Terbaru dulu. Hanya indeks bawaan `createdAt`, tanpa listener. */
export async function listSubmissions(
  after: QueryDocumentSnapshot | null = null,
): Promise<SubmissionPage> {
  const q = query(
    collection(requireFirebase().db, COLLECTIONS.submissions),
    orderBy("createdAt", "desc"),
    ...(after ? [startAfter(after)] : []),
    limit(SUBMISSION_PAGE),
  );
  const { docs } = await getDocs(q);
  return {
    rows: docs.map((d) => parseSubmission(d.id, d.data())).filter((r) => r !== null),
    cursor: docs.length === SUBMISSION_PAGE ? docs[docs.length - 1]! : null,
  };
}
