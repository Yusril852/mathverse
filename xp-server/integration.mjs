import process from "node:process";
import assert from "node:assert/strict";
import { getFirestore } from "firebase-admin/firestore";
import {
  scopedBoard,
  recordProgress,
  boardProgress,
  boardProfile,
  boardAccount,
} from "./lib/index.js";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const projectId = "mathverse-rules-test";
assert.equal(process.env.GCLOUD_PROJECT, projectId);
assert.match(process.env.FIRESTORE_EMULATOR_HOST ?? "", /^127\.0\.0\.1:\d+$/);
const db = getFirestore();
const uid = "xp-integration";
const auth = { uid, token: { firebase: { sign_in_provider: "google.com" } } };
const user = db.doc("users/" + uid);
const ref = db.doc("progressSummaries/" + uid);
const questionIds = [1, 2, 3, 4, 5].map((n) => "alj-unsur-1-0" + n);
const command = {
  kind: "practice",
  attempt: {
    questionIds,
    bankVersion: 1,
    answers: [null, { type: "short-answer", text: "-8" }, null, null, null],
  },
  score: 5,
  xp: 999,
};
const call = (id = uid, cmd = command) =>
  recordProgress.run({ auth, data: { uid: id, command: cmd } });
await user.set({ role: "student", isActive: false });
await assert.rejects(call(), { code: "permission-denied" });
await user.update({ isActive: true });
await assert.rejects(call("other"), { code: "permission-denied" });
await assert.rejects(call(uid, { kind: "quests", completed: { "hub-jelajah": 1 } }), {
  code: "invalid-argument",
});
const attempts = await Promise.allSettled([call(), call()]);
assert.equal(attempts.filter((a) => a.status === "fulfilled").length, 1);
const blocked = attempts.find((a) => a.status === "rejected").reason;
assert.equal(blocked.code, "resource-exhausted");
assert.equal(blocked.details.reason, "cooldown");
const sessions = db.collection("submissions").where("uid", "==", uid);
const initial = await sessions.get();
assert.equal(initial.size, 1);
await initial.docs[0].ref.update({ createdAt: new Date(Date.now() - 10000) });
const second = await Promise.allSettled([call(), call()]);
assert.equal(second.filter((a) => a.status === "fulfilled").length, 1);
assert.equal(second.find((a) => a.status === "rejected").reason.details.reason, "limit");
await assert.rejects(call(), (e) => e.details.reason === "limit");
assert.equal((await ref.get()).get("xp.total"), 5);
// Soal kelima baru dijawab benar setelah dua riwayat tersimpan.
const extra = structuredClone(command);
extra.attempt.answers[4] = { type: "short-answer", text: "11" };
for (let i = 0; i < 2; i++) {
  await assert.rejects(
    call(uid, extra),
    (e) =>
      e.code === "resource-exhausted" &&
      e.details.reason === "limit" &&
      e.details.progressProcessed === true &&
      e.details.historySaved === false,
  );
  const progress = await ref.get();
  assert.equal(progress.get("xp.total"), 10);
  assert.ok(progress.get("mastered").includes(questionIds[4]));
}
const history = await db.collection("submissions").where("uid", "==", uid).get();
assert.equal(history.size, 2);
for (const doc of history.docs) {
  assert.equal(doc.get("score"), 1);
  assert.deepEqual(doc.get("questionIds"), questionIds);
  assert.equal(doc.get("outcomes").length, 5);
  assert.equal(doc.get("difficulty"), 1);
  assert.equal(typeof doc.get("subtopic"), "string");
  assert.equal(doc.get("bankVersion"), 1);
  assert.equal(doc.get("kind"), "latihan-mandiri");
  assert.ok(doc.get("createdAt").toMillis());
  assert.equal(doc.get("verified"), true);
  assert.equal(doc.get("answers"), undefined);
}
await db
  .collection("submissions")
  .add({ uid, questionIds, bankVersion: 1, outcomes: Array(5).fill("correct") });
await ref.delete();
const path = join(mkdtempSync(join(tmpdir(), "mathverse-")), "approval.json");
writeFileSync(path, JSON.stringify({ uid, projectId, mastered: [], quests: [] }));
const migrate = (...args) =>
  execFileSync(process.execPath, ["xp-server/lib/migrate.js", projectId, uid, path, ...args]);
migrate();
assert.equal((await ref.get()).exists, false);
migrate("--apply");
assert.equal((await ref.get()).get("xp.total"), 5);
const publicUsername = "Aljabar-7K4M2";
const avatar = { preset: "explorer", skin: "#abcdef", shirt: "#123456" };
const profile = db.doc("publicProfiles/" + uid);
await user.update({
  school: "Sekolah A",
  classId: "7A",
  onboardingCompleted: true,
  publicUsername,
  fullName: "Privat",
});
await profile.set({
  publicUsername,
  avatarConfig: { ...avatar, email: "privat", preset: "privat" },
});
const trigger = (fn) => fn.run({ params: { uid } });
const board = db.collection("leaderboard");
for (const [fn, source, bad] of [
  [boardProgress, ref, { xp: { total: "bad" } }],
  [boardProfile, profile, { avatarConfig: 42 }],
  [boardAccount, user, { classId: [] }],
]) {
  const original = (await source.get()).data();
  await source.update(bad);
  assert.equal(await trigger(fn), "invalid");
  assert.equal((await board.get()).size, 0);
  await source.set(original);
}
await trigger(boardProgress);
const first = (await board.get()).docs[0];
assert.notEqual(first.id, uid);
assert.deepEqual(first.data(), { publicUsername, avatar, xp: 5 });
const scoped = (scope) => scopedBoard.run({ auth, data: { scope, school: "Palsu" } });
for (const scope of ["school", "room", "grade"])
  assert.deepEqual(await scoped(scope), [first.data()]);
await assert.rejects(scoped("other"), { code: "invalid-argument" });
await user.update({ classId: "7B" });
assert.deepEqual(await scoped("room"), []);
assert.equal((await scoped("grade")).length, 1);
await trigger(boardAccount);
assert.equal((await scoped("room")).length, 1);
await db.doc("settings/leaderboard").set({ enabled: false });
assert.equal(await scoped("room"), null);
await db.doc("settings/leaderboard").set({ enabled: true });
await profile.update({ "avatarConfig.shirt": "#000000" });
await trigger(boardProfile);
assert.equal((await first.ref.get()).get("avatar.shirt"), "#000000");
await user.update({ isActive: false });
await trigger(boardAccount);
await trigger(boardProgress);
assert.equal((await board.get()).size, 0);
await user.update({ isActive: true });
const backfill = (...flags) =>
  JSON.parse(
    execFileSync(process.execPath, ["xp-server/lib/backfill.js", projectId, ...flags], {
      encoding: "utf8",
    }),
  );
const preview = backfill();
assert.equal(preview.applied, false);
assert.equal(preview.upsert, 1);
assert.equal((await board.get()).size, 0);
assert.equal((await db.doc("leaderboardKeys/" + uid).get()).exists, false);
assert.deepEqual(await scoped("room"), []);
assert.equal(backfill("--apply").applied, true);
assert.equal(backfill().upsert, 1);
assert.equal((await board.get()).size, 1);
await ref.delete();
await trigger(boardProgress);
assert.equal((await board.get()).size, 0);
await db.terminate();
