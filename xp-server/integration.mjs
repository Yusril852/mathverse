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
await Promise.all([call(), call()]);
assert.equal((await ref.get()).get("xp.total"), 5);
const history = await db.collection("submissions").where("uid", "==", uid).get();
assert.equal(history.size, 2);
for (const doc of history.docs) {
  assert.equal(doc.get("score"), 1);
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
execFileSync(process.execPath, ["xp-server/lib/backfill.js", projectId, "--apply"]);
assert.equal((await board.get()).size, 1);
await ref.delete();
await trigger(boardProgress);
assert.equal((await board.get()).size, 0);
await db.terminate();
