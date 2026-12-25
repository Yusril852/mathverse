import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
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
    const receivedAt = Date.now();
    const result = await db.runTransaction(async (tx) => {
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
      let blocked: "limit" | "cooldown" | undefined;
      if (submission) {
        // Ringkasan UID dibaca dan ditulis dalam transaksi yang sama, termasuk saat
        // belum ada riwayat. Transaksi paralel harus membaca ulang setelah konflik.
        const rows = await tx.get(
          db
            .collection("submissions")
            .where("uid", "==", uid)
            .where("subtopic", "==", submission.subtopic)
            .where("difficulty", "==", submission.difficulty)
            .limit(2),
        );
        const last = rows.docs[0]?.get("createdAt");
        if (rows.size >= 2) blocked = "limit";
        else if (last instanceof Timestamp && receivedAt - last.toMillis() < 3000)
          blocked = "cooldown";
        if (!blocked)
          tx.create(history, {
            ...submission,
            uid,
            verified: true,
            createdAt: FieldValue.serverTimestamp(),
          });
      }
      // Hindari memicu sinkronisasi papan lagi untuk pengulangan tanpa XP baru.
      const mastered = previous.get("mastered");
      if (
        !blocked ||
        !Array.isArray(mastered) ||
        next.mastered.some((id) => !mastered.includes(id))
      )
        tx.set(ref, { ...next, updatedAt: FieldValue.serverTimestamp() });
      return { quests: next.quests, blocked };
    });
    // Hanya riwayat yang dibatasi. XP soal unik tetap diproses sebelum merespons.
    if (result.blocked)
      throw new HttpsError(
        "resource-exhausted",
        result.blocked === "limit"
          ? "Batas dua riwayat latihan untuk subbab dan tingkat ini tercapai."
          : "Pengiriman terlalu cepat. Tunggu tiga detik.",
        { reason: result.blocked, historySaved: false, progressProcessed: true },
      );
    return result.quests;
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
