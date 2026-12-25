import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { applyCommand, type Command } from "@/learning/progression/verify";

initializeApp();
export const recordProgress = onCall<{ uid: string; command: Command }>(
  { region: "asia-southeast2", maxInstances: 10 },
  async ({ auth, data }) => {
    if (!auth || auth.token.firebase.sign_in_provider === "anonymous" || data?.uid !== auth.uid)
      throw new HttpsError("permission-denied", "Silakan masuk kembali.");
    const uid = auth.uid;
    const db = getFirestore();
    const ref = db.collection("progressSummaries").doc(uid);
    const history = db.collection("submissions").doc();
    return db.runTransaction(async (tx) => {
      const [user, previous] = await tx.getAll(db.collection("users").doc(uid), ref);
      if (!user || !previous || user.get("isActive") !== true || user.get("role") !== "student")
        throw new HttpsError("permission-denied", "Akun siswa tidak aktif.");
      let result;
      try {
        result = applyCommand(previous.data() ?? {}, data.command, Date.now());
      } catch {
        throw new HttpsError("invalid-argument", "Data progres tidak valid.");
      }
      const { next, submission } = result;
      if (submission)
        tx.create(history, {
          ...submission,
          uid,
          verified: true,
          createdAt: FieldValue.serverTimestamp(),
        });
      tx.set(ref, { ...next, updatedAt: FieldValue.serverTimestamp() });
      return next.quests;
    });
  },
);

import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { refreshBoard } from "./leaderboard";
const syncBoard = (document: `${string}/{uid}`) =>
  onDocumentWritten(
    { document, region: "asia-southeast2", retry: true, maxInstances: 10 },
    (event) => refreshBoard(event.params.uid),
  );
export const boardProgress = syncBoard("progressSummaries/{uid}");
export const boardProfile = syncBoard("publicProfiles/{uid}");
export const boardAccount = syncBoard("users/{uid}");
export { scopedBoard } from "./groups";
