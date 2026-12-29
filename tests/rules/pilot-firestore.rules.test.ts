import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { resolveHome } from "../../src/auth/permissions";

let env: RulesTestEnvironment;
type Firestore = ReturnType<RulesTestContext["firestore"]>;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-mathverse-payments",
    firestore: {
      rules: readFileSync("pilot/firestore.rules", "utf8"),
    },
  });
});
afterAll(async () => env?.cleanup());
beforeEach(async () => env.clearFirestore());

const admin = (verified = true) =>
  env
    .authenticatedContext("master", { email: "ysril852@gmail.com", email_verified: verified })
    .firestore();
const roster = { schoolName: "Sekolah Uji", classes: { "7A": ["Siswa Fiktif"] } };
const lockRecord = () => ({ status: "locked", updatedAt: serverTimestamp() });
const email = "siswa@example.test";
const otherEmail = "lain@example.test";
const student = (uid: string, address = email, verified = true) =>
  env
    .authenticatedContext(uid, {
      email: address,
      email_verified: verified,
      firebase: { sign_in_provider: "google.com" },
    })
    .firestore();
const account = (uid: string, emailAddress = email) => ({
  uid,
  email: emailAddress,
  role: "student",
  schoolType: "smpn3kaliwungu",
  school: "Sekolah Uji",
  classId: "7A",
  fullName: "Siswa Fiktif",
  isUnlistedName: true,
  publicUsername: "Aljabar-7K4M2",
  isActive: true,
  onboardingCompleted: true,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
const publicProfile = (uid: string) => ({
  uid,
  publicUsername: "Aljabar-7K4M2",
  avatarConfig: null,
  updatedAt: serverTimestamp(),
});
const invite = (db: Firestore, studentKey: string, address: string) => {
  const batch = writeBatch(db);
  batch.set(doc(db, "pilotStudents", studentKey), { email: address });
  batch.set(doc(db, "pilotInvitations", address), {
    studentKey,
    claimedUid: null,
    createdAt: serverTimestamp(),
  });
  return batch.commit();
};
const onboard = (db: Firestore, uid: string, address: string, claimEmail?: string) => {
  const batch = writeBatch(db);
  batch.set(doc(db, "users", uid), account(uid, address));
  batch.set(doc(db, "publicProfiles", uid), publicProfile(uid));
  if (claimEmail) batch.update(doc(db, "pilotInvitations", claimEmail), { claimedUid: uid });
  return batch.commit();
};

it("menolak penguncian dari admin dan membatalkan penonaktifan dalam batch yang sama", async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "users/s1"), { role: "student", isActive: true });
  });
  const db = admin();
  const student = doc(db, "users/s1");
  const marker = doc(db, "privacyDeletions/s1");
  const batch = writeBatch(db);
  batch.update(student, { isActive: false });
  batch.set(marker, lockRecord());
  await assertFails(batch.commit());
  expect((await assertSucceeds(getDoc(student))).data()?.isActive).toBe(true);
  expect((await assertSucceeds(getDoc(marker))).exists()).toBe(false);
  await assertSucceeds(updateDoc(student, { isActive: false }));
  await assertFails(setDoc(marker, lockRecord()));
  await assertFails(deleteDoc(student));
});

it("menolak purge dan perubahan penanda walaupun akun sudah punya kunci historis", async () => {
  const purgePaths = [
    "users/s1",
    "publicProfiles/s1",
    "inventory/s1",
    "outfits/s1",
    "playerProgress/s1",
    "progressSummaries/s1",
    "schoolAssignments/s1/tasks/t1",
    "schoolAssignments/s1/tasks/t1/attempts/awal",
    "submissions/s1-result",
    "leaderboard/s1",
  ];
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const key of purgePaths) {
      await setDoc(doc(db, key), { uid: "s1" });
    }
    await setDoc(doc(db, "privacyDeletions/s1"), lockRecord());
  });
  const db = admin();
  for (const key of purgePaths) {
    await assertFails(deleteDoc(doc(db, key)));
  }
  const marker = doc(db, "privacyDeletions/s1");
  await assertSucceeds(getDoc(marker));
  await assertFails(deleteDoc(marker));
  await env.withSecurityRulesDisabled(async (ctx) => {
    const seeded = ctx.firestore();
    for (const key of purgePaths) {
      await deleteDoc(doc(seeded, key));
    }
  });
  await assertFails(updateDoc(marker, { status: "firestore_done", updatedAt: serverTimestamp() }));
});

it("membatasi get dan list roster historis ke Master Admin terverifikasi", async () => {
  const db = admin();
  const historical = doc(db, "schoolRosters/tahun-lalu");
  await assertSucceeds(setDoc(historical, roster));
  await assertSucceeds(updateDoc(historical, { schoolName: "Sekolah Uji Tahun Lalu" }));
  await assertSucceeds(getDoc(historical));
  await assertSucceeds(getDocs(collection(db, "schoolRosters")));
  await assertFails(deleteDoc(historical));

  for (const reader of [
    env.unauthenticatedContext().firestore(),
    env.authenticatedContext("anon", { firebase: { sign_in_provider: "anonymous" } }).firestore(),
    env.authenticatedContext("s1", { email_verified: true }).firestore(),
    admin(false),
  ]) {
    await assertFails(getDoc(doc(reader, historical.path)));
    await assertFails(getDocs(collection(reader, "schoolRosters")));
    await assertFails(setDoc(doc(reader, "schoolRosters/baruuji"), roster));
  }
});

it("master admin menerbitkan dua dokumen atomik, satu per ID siswa dan email", async () => {
  const db = admin();
  await assertFails(invite(student("s1"), "sekolah-001", email));
  await assertFails(invite(admin(false), "sekolah-001", email));
  await assertFails(
    setDoc(doc(db, "pilotInvitations", email), {
      studentKey: "sekolah-001",
      claimedUid: null,
      createdAt: serverTimestamp(),
    }),
  );
  await assertFails(setDoc(doc(db, "pilotStudents", "sekolah-001"), { email }));
  await assertSucceeds(invite(db, "sekolah-001", email));
  await assertFails(invite(db, "sekolah-001", otherEmail));
  await assertFails(invite(db, "sekolah-002", email));
  expect((await getDoc(doc(db, "pilotInvitations", otherEmail))).exists()).toBe(false);
  expect((await getDoc(doc(db, "pilotStudents", "sekolah-002"))).exists()).toBe(false);
});

it("hanya akun tujuan terverifikasi boleh membaca undangan miliknya", async () => {
  await assertSucceeds(invite(admin(), "sekolah-001", email));
  await assertSucceeds(invite(admin(), "sekolah-002", otherEmail));
  const db = student("s1", email.toUpperCase());
  await assertSucceeds(getDoc(doc(db, "pilotInvitations", email)));
  await assertFails(getDoc(doc(db, "pilotInvitations", otherEmail)));
  await assertFails(getDocs(collection(db, "pilotInvitations")));
  await assertFails(getDoc(doc(db, "pilotStudents", "sekolah-001")));
  await assertFails(getDoc(doc(student("unverified", email, false), "pilotInvitations", email)));
  await assertFails(
    getDoc(doc(env.unauthenticatedContext().firestore(), "pilotInvitations", email)),
  );
  await assertFails(onboard(student("wrong", otherEmail), "wrong", otherEmail, email));
  await assertFails(onboard(student("unverified", email, false), "unverified", email, email));
});

it("menolak klaim tanpa profil, profil tanpa klaim, dan klaim parsial", async () => {
  const db = student("s1");
  await assertFails(onboard(db, "s1", email, email));
  await assertSucceeds(invite(admin(), "sekolah-001", email));
  const claim = doc(db, "pilotInvitations", email);
  await assertFails(updateDoc(claim, { claimedUid: "s1" }));
  await assertFails(setDoc(doc(db, "users", "s1"), account("s1")));
  const batch = writeBatch(db);
  batch.set(doc(db, "users", "s1"), account("s1"));
  batch.update(claim, { claimedUid: "s1" });
  await assertFails(batch.commit());
  expect((await getDoc(claim)).get("claimedUid")).toBeNull();
  expect((await getDoc(doc(db, "users", "s1"))).exists()).toBe(false);
});

it("tepat satu UID menang pada klaim serentak dan profilnya lengkap", async () => {
  await assertSucceeds(invite(admin(), "sekolah-001", email));
  const first = student("s1");
  const second = student("s2", email.toUpperCase());
  const results = await Promise.allSettled([
    onboard(first, "s1", email, email),
    onboard(second, "s2", email.toUpperCase(), email),
  ]);
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  const winner = (await getDoc(doc(first, "pilotInvitations", email))).get("claimedUid");
  expect(["s1", "s2"]).toContain(winner);
  const loser = winner === "s1" ? "s2" : "s1";
  expect((await getDoc(doc(admin(), "users", winner))).get("onboardingCompleted")).toBe(true);
  expect((await getDoc(doc(admin(), "publicProfiles", winner))).exists()).toBe(true);
  expect((await getDoc(doc(admin(), "users", loser))).exists()).toBe(false);
  expect((await getDoc(doc(admin(), "publicProfiles", loser))).exists()).toBe(false);
  await assertFails(onboard(first, "s1", email, email));
  await assertFails(onboard(second, "s2", email.toUpperCase(), email));
});

it("kontrak Hosting 88a13d6: siswa lama masuk, roster tertutup, batch lama tidak dapat mendaftar", async () => {
  const db = student("legacy");
  const newcomer = student("new", otherEmail);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const seed = ctx.firestore();
    await setDoc(doc(seed, "users", "legacy"), account("legacy"));
    await setDoc(doc(seed, "publicProfiles", "legacy"), publicProfile("legacy"));
    await setDoc(doc(seed, "progressSummaries", "legacy"), { synthetic: true });
  });
  await assertSucceeds(setDoc(doc(admin(), "schoolRosters", "smpn3kaliwungu"), roster));
  await assertFails(getDoc(doc(db, "schoolRosters", "smpn3kaliwungu")));
  const profile = (await assertSucceeds(getDoc(doc(db, "users", "legacy")))).data();
  expect(
    resolveHome({
      isAdmin: false,
      profile: profile
        ? { isActive: profile.isActive, onboardingCompleted: profile.onboardingCompleted }
        : null,
    }),
  ).toBe("/student");
  await assertSucceeds(getDoc(doc(db, "progressSummaries", "legacy")));
  await assertSucceeds(getDoc(doc(db, "publicProfiles", "legacy")));
  await assertSucceeds(updateDoc(doc(admin(), "users", "legacy"), { fullName: "Koreksi Fiktif" }));
  await assertSucceeds(updateDoc(doc(admin(), "users", "legacy"), { isActive: false }));
  await assertFails(updateDoc(doc(db, "users", "legacy"), { isActive: true }));
  await assertSucceeds(invite(admin(), "sekolah-002", otherEmail));
  await assertFails(getDoc(doc(newcomer, "schoolRosters", "smpn3kaliwungu")));
  await assertFails(onboard(newcomer, "new", otherEmail));
  expect(
    (await getDoc(doc(newcomer, "pilotInvitations", otherEmail))).get("claimedUid"),
  ).toBeNull();
});

it("pilot equip aset impor sah dan menolak premium tanpa hak", async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "users/s1"), account("s1"));
  });
  const db = student("s1");
  const outfit = doc(db, "outfits/s1");
  await assertSucceeds(setDoc(outfit, { head: "gamelan-head-common-iket-penabuh" }));
  expect((await assertSucceeds(getDoc(outfit))).get("head")).toBe("gamelan-head-common-iket-penabuh");
  await assertFails(setDoc(outfit, { head: "head_prism" }));
  await assertFails(setDoc(outfit, { body: "gamelan-head-common-iket-penabuh" }));
});
