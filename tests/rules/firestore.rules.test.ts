import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  type Firestore,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { algebraBank } from "../../src/learning/questionBank/algebra";
import { saveProgress, slotId } from "../../src/services/xp";
import { boardRow } from "../../src/services/boardData";
import { createProgress } from "../../src/game/quests/engine";
import { parseSubmission } from "../../src/learning/assessment/submissionView";

const ADMIN = "ysril852@gmail.com";
let env: RulesTestEnvironment;

const asUser = (uid: string, email = `${uid}@gmail.com`, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();

const studentDoc = (uid: string, over: Record<string, unknown> = {}) => ({
  uid,
  email: `${uid}@gmail.com`,
  role: "student",
  school: "SMP Negeri 3 Kaliwungu",
  schoolType: "smpn3kaliwungu",
  classId: "7A",
  fullName: `SISWA ${uid.toUpperCase()}`,
  isUnlistedName: false,
  publicUsername: "Aljabar-7K4M2",
  isActive: true,
  onboardingCompleted: true,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});
const publicDoc = (uid: string, name = "Aljabar-7K4M2") => ({
  uid,
  publicUsername: name,
  avatarConfig: { preset: "explorer", skin: "#f1c27d", shirt: "#22d3ee" },
  updatedAt: serverTimestamp(),
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "mathverse-rules-test",
    firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const uid of ["s1", "s2"]) {
      await setDoc(doc(db, `users/${uid}`), studentDoc(uid));
      await setDoc(doc(db, `publicProfiles/${uid}`), publicDoc(uid));
    }
    await setDoc(doc(db, "schoolRosters/smpn3kaliwungu"), {
      schoolName: "SMP Negeri 3 Kaliwungu",
      classes: { "7A": ["SISWA S1"] },
    });
  });
});

describe("tanpa login", () => {
  it("semua ditolak", async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "users/s1")));
    await assertFails(getDoc(doc(db, "publicProfiles/s1")));
    await assertFails(getDoc(doc(db, "schoolRosters/smpn3kaliwungu")));
    await assertFails(setDoc(doc(db, "users/s3"), studentDoc("s3")));
  });
});

describe("onboarding siswa", () => {
  const commit = (uid: string, user: Record<string, unknown>, pub: Record<string, unknown>) => {
    const db = asUser(uid);
    const b = writeBatch(db);
    b.set(doc(db, `users/${uid}`), user);
    b.set(doc(db, `publicProfiles/${uid}`), pub);
    return b.commit();
  };
  it("membuat users dan publicProfiles miliknya dengan publicUsername cocok", async () => {
    await assertSucceeds(commit("s3", studentDoc("s3"), publicDoc("s3")));
  });
  it("menolak role admin", async () => {
    await assertFails(commit("s3", studentDoc("s3", { role: "admin" }), publicDoc("s3")));
  });
  it("menolak field tambahan yang tidak sah", async () => {
    await assertFails(commit("s3", studentDoc("s3", { xp: 9999 }), publicDoc("s3")));
  });
  it("menolak publicUsername yang tidak cocok antara dua dokumen", async () => {
    await assertFails(commit("s3", studentDoc("s3"), publicDoc("s3", "Vektor-ZZZZZ")));
  });
  it("menolak email yang berbeda dari akun Google", async () => {
    await assertFails(
      commit("s3", studentDoc("s3", { email: "orang.lain@gmail.com" }), publicDoc("s3")),
    );
  });
  it("menolak membuat dokumen untuk uid lain", async () => {
    await assertFails(setDoc(doc(asUser("s3"), "users/s4"), studentDoc("s4")));
  });
});

describe("batas baca siswa", () => {
  it("membaca users sendiri, bukan milik siswa lain", async () => {
    await assertSucceeds(getDoc(doc(asUser("s1"), "users/s1")));
    await assertFails(getDoc(doc(asUser("s1"), "users/s2")));
  });
  it("tidak bisa membaca semua users, tetapi bisa membaca publicProfiles siswa lain", async () => {
    await assertFails(getDocs(collection(asUser("s1"), "users")));
    await assertSucceeds(getDoc(doc(asUser("s1"), "publicProfiles/s2")));
  });
});

describe("siswa tidak bisa mengubah identitas", () => {
  it("menolak ubah role, fullName, classId, school, publicUsername, isActive", async () => {
    const ref = doc(asUser("s1"), "users/s1");
    for (const patch of [
      { role: "admin" },
      { fullName: "NAMA BARU" },
      { classId: "7B" },
      { school: "Sekolah Lain" },
      { publicUsername: "Naga-AAAAA" },
      { isActive: false },
    ]) {
      await assertFails(updateDoc(ref, patch));
    }
  });
  it("hanya boleh mengubah avatarConfig dan updatedAt pada publicProfiles sendiri", async () => {
    const ref = doc(asUser("s1"), "publicProfiles/s1");
    await assertSucceeds(
      updateDoc(ref, {
        avatarConfig: { preset: "x", skin: "#fff", shirt: "#000" },
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(updateDoc(ref, { publicUsername: "Naga-AAAAA" }));
    await assertFails(
      updateDoc(doc(asUser("s1"), "publicProfiles/s2"), { updatedAt: serverTimestamp() }),
    );
  });
});

describe("identitas admin", () => {
  it("email lain (terverifikasi) bukan admin", async () => {
    const db = asUser("x1", "guru.lain@gmail.com", true);
    await assertFails(getDoc(doc(db, "users/s1")));
    await assertFails(setDoc(doc(db, "schoolRosters/smpn3kaliwungu"), { classes: {} }));
  });
  it("email admin yang belum terverifikasi ditolak", async () => {
    const db = asUser("adm", ADMIN, false);
    await assertFails(getDoc(doc(db, "users/s1")));
    await assertFails(setDoc(doc(db, "schoolRosters/smpn3kaliwungu"), { classes: {} }));
  });
  it("token tanpa email_verified ditolak tanpa evaluation error", async () => {
    const db = env.authenticatedContext("adm", { email: ADMIN }).firestore();
    await assertFails(getDoc(doc(db, "users/s1")));
  });
});

describe("master admin", () => {
  it("membaca semua users, mengubah identitas dan status, menulis roster", async () => {
    const db = asUser("adm", ADMIN, true);
    await assertSucceeds(getDocs(collection(db, "users")));
    await assertSucceeds(
      updateDoc(doc(db, "users/s1"), {
        classId: "7B",
        fullName: "KOREKSI NAMA",
        isActive: false,
        updatedAt: serverTimestamp(),
      }),
    );
    await assertSucceeds(
      setDoc(doc(db, "schoolRosters/smpn3kaliwungu"), {
        schoolName: "SMP Negeri 3 Kaliwungu",
        classes: { "7B": ["A"] },
      }),
    );
  });
  it("email admin huruf besar tetap dikenali", async () => {
    await assertSucceeds(getDoc(doc(asUser("adm", "YSRIL852@Gmail.com", true), "users/s1")));
  });
  it("membuat profil admin minimalnya sendiri", async () => {
    const db = asUser("adm", ADMIN, true);
    await assertSucceeds(
      setDoc(doc(db, "users/adm"), {
        uid: "adm",
        email: ADMIN,
        role: "admin",
        isActive: true,
        onboardingCompleted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  });
  it("mengacak publicUsername di dua dokumen sekaligus", async () => {
    const db = asUser("adm", ADMIN, true);
    const b = writeBatch(db);
    b.update(doc(db, "users/s1"), { publicUsername: "Naga-NEW22", updatedAt: serverTimestamp() });
    b.set(
      doc(db, "publicProfiles/s1"),
      { uid: "s1", publicUsername: "Naga-NEW22", updatedAt: serverTimestamp() },
      { merge: true },
    );
    await assertSucceeds(b.commit());
  });
});

describe("schoolRosters", () => {
  it("siswa boleh membaca, tidak boleh menulis", async () => {
    const db = asUser("s1");
    await assertSucceeds(getDoc(doc(db, "schoolRosters/smpn3kaliwungu")));
    await assertFails(setDoc(doc(db, "schoolRosters/smpn3kaliwungu"), { classes: {} }));
    await assertFails(updateDoc(doc(db, "schoolRosters/smpn3kaliwungu"), { schoolName: "x" }));
  });
});

describe("Spark", () => {
  const uid = "s1";
  const Q1 = "hub-selamat-datang",
    Q3 = "hub-kristal-angka";
  const practice = (last = false) => ({
    kind: "practice" as const,
    attempt: {
      bankVersion: 1,
      questionIds: [1, 2, 3, 4, 5].map((n) => "alj-unsur-1-0" + n),
      answers: [
        null,
        { type: "short-answer" as const, text: "-8" },
        null,
        null,
        last ? { type: "short-answer" as const, text: "11" } : null,
      ],
    },
  });
  const stats = (over = {}) => ({
    quests: createProgress(),
    mastered: ["alj-unsur-1-02"],
    xp: { total: 5, practice: 5, quest: 0 },
    updatedAt: serverTimestamp(),
    ...over,
  });
  async function pair(db: ReturnType<typeof asUser>, over = {}, row = {}) {
    const batch = writeBatch(db);
    batch.set(doc(db, "progressSummaries/s1"), stats(over));
    batch.set(doc(db, "leaderboard/s1"), {
      ...(await boardRow(studentDoc(uid), publicDoc(uid), 5)),
      ...row,
    });
    return batch.commit();
  }
  it("progres lama hanya dibaca pemilik dan admin", async () => {
    const ref = doc(asUser(uid), "playerProgress/s1");
    await assertSucceeds(getDoc(ref));
    await assertFails(setDoc(ref, createProgress()));
    await assertFails(getDoc(doc(asUser("s2"), "playerProgress/s1")));
    await assertSucceeds(getDoc(doc(asUser("admin", ADMIN), "playerProgress/s1")));
  });
  it("dua tab, batas dua slot dan XP baru tetap atomik", async () => {
    const db = asUser(uid);
    // rules-unit-testing membungkus SDK modular dalam API compat.
    const client = db as unknown as Firestore;
    const results = await Promise.all([
      saveProgress(uid, practice(), client),
      saveProgress(uid, practice(), asUser(uid) as unknown as Firestore),
    ]);
    expect(results.map((x) => x.status).sort()).toEqual(["cooldown", "saved"]);
    await new Promise((resolve) => setTimeout(resolve, 3200));
    expect((await saveProgress(uid, practice(), client)).status).toBe("saved");
    expect((await saveProgress(uid, practice(true), client)).status).toBe("limit");
    expect((await getDoc(doc(db, "progressSummaries/s1"))).get("xp.total")).toBe(10);
    const admin = asUser("admin", ADMIN);
    expect((await getDoc(doc(admin, "leaderboard/s1"))).get("xp")).toBe(10);
    const history = await getDocs(collection(admin, "submissions"));
    expect(history.size).toBe(2);
    for (const row of history.docs) expect(parseSubmission(row.id, row.data())?.score).toBe(1);
    await saveProgress(
      uid,
      { kind: "quests", actions: [{ type: "accept", target: Q1 }], checkpoint: null },
      client,
    );
    expect((await getDoc(doc(db, "progressSummaries/s1"))).get("quests.active")[Q1]).toBeDefined();
  });
  it("migrasi misi lama dengan kristal aktif dan latihan baru dalam satu transaksi", async () => {
    const db = asUser(uid);
    const quests = createProgress();
    quests.completed = { [Q1]: 1, "hub-jelajah": 2 };
    quests.rewards.xp = { total: 30, bySource: { quest: 30 } };
    quests.checkpoint = { x: 1, z: 2, areaId: "plaza-utama" };
    quests.active[Q3] = {
      startedAt: 3,
      objectives: { "kumpul-kristal": 1 },
      found: { "kumpul-kristal": ["kristal-angka-1"] },
    };
    await env.withSecurityRulesDisabled((ctx) =>
      setDoc(doc(ctx.firestore(), "playerProgress/s1"), quests),
    );
    const client = db as unknown as Firestore;
    expect((await saveProgress(uid, practice(), client)).status).toBe("saved");
    expect((await getDoc(doc(db, "progressSummaries/s1"))).get("xp.total")).toBe(35);
    await new Promise((resolve) => setTimeout(resolve, 3100));
    expect((await saveProgress(uid, practice(true), client)).status).toBe("saved");
    const saved = await getDoc(doc(db, "progressSummaries/s1"));
    expect(saved.get("xp.total")).toBe(40);
    expect(saved.get("quests")).toEqual(quests);
  });
  it("ringkasan privat dan XP papan harus cocok", async () => {
    const db = asUser(uid),
      ref = doc(db, "progressSummaries/s1");
    await assertFails(setDoc(ref, stats()));
    await assertFails(pair(db, {}, { xp: 6 }));
    await assertFails(pair(db, {}, { room: "palsu" }));
    await assertFails(pair(db, {}, { publicUsername: "Aljabar-ABCDE" }));
    await assertSucceeds(pair(db));
    await assertFails(deleteDoc(ref));
    await assertFails(getDocs(collection(db, "progressSummaries")));
    for (const other of [
      asUser("s2"),
      env.authenticatedContext(uid, { firebase: { sign_in_provider: "anonymous" } }).firestore(),
      env.unauthenticatedContext().firestore(),
    ]) {
      await assertFails(getDoc(doc(other, "progressSummaries/s1")));
      await assertFails(pair(other));
    }
    for (const bad of [
      { mastered: ["x"] },
      { mastered: ["alj-unsur-1-02", "alj-unsur-1-02"] },
      { xp: { total: -1, practice: -1, quest: 0 } },
      { xp: { total: 5, practice: 0, quest: 5 } },
      { xp: 5 },
      { updatedAt: 1 },
      { extra: true },
    ]) {
      await assertFails(setDoc(ref, stats(bad)));
    }
    await assertFails(
      pair(
        db,
        { mastered: [], xp: { total: 0, quest: 0, practice: 0 } },
        { xp: 0, visible: false },
      ),
    );
    await assertFails(updateDoc(doc(db, "leaderboard/s1"), { xp: 10 }));
  });
  it("menerima seluruh bank, misi dan checkpoint serta kueri tiap cakupan", async () => {
    const db = asUser(uid);
    const quests = createProgress();
    quests.completed = { [Q1]: 1, "hub-jelajah": 2, [Q3]: 3 };
    quests.rewards.xp = { total: 60, bySource: { quest: 60 } };
    quests.checkpoint = { x: 2, z: 3, areaId: "plaza-utama" };
    await assertSucceeds(
      pair(
        db,
        {
          quests,
          mastered: algebraBank.map((q) => q.id),
          xp: { total: 2310, quest: 60, practice: 2250 },
        },
        { xp: 2310 },
      ),
    );
    const row = await boardRow(studentDoc(uid), publicDoc(uid), 2310);
    for (const field of ["room", "grade", "school"] as const) {
      const q = query(
        collection(db, "leaderboard"),
        where("visible", "==", true),
        where(field, "==", row[field]),
        orderBy("xp", "desc"),
        limit(10),
      );
      expect((await getDocs(q)).size).toBe(1);
    }
  });
  it("akun nonaktif ditolak", async () => {
    await updateDoc(doc(asUser("admin", ADMIN), "users/s1"), { isActive: false });
    await assertFails(pair(asUser(uid)));
    await assertFails(getDoc(doc(asUser(uid), "progressSummaries/s1")));
  });
  it("koreksi nama dan status admin memperbarui papan", async () => {
    await pair(asUser(uid));
    const admin = asUser("admin", ADMIN);
    const batch = writeBatch(admin);
    const publicUsername = "Prisma-7K4M2";
    batch.update(doc(admin, "users/s1"), { publicUsername, isActive: false });
    batch.update(doc(admin, "publicProfiles/s1"), { publicUsername });
    batch.update(doc(admin, "leaderboard/s1"), { publicUsername, visible: false });
    await assertSucceeds(batch.commit());
  });
  it("misi selesai dan XP misi sah", async () => {
    const db = asUser(uid);
    const quests = createProgress();
    quests.completed[Q1] = 1;
    quests.rewards.xp = { total: 10, bySource: { quest: 10 } };
    await assertSucceeds(
      pair(db, { quests, xp: { total: 15, quest: 10, practice: 5 } }, { xp: 15 }),
    );
    await assertFails(pair(db));
  });
  it("bentuk misi tidak sah ditolak", async () => {
    const db = asUser(uid);
    await pair(db);
    const invalid = (over: object) =>
      setDoc(doc(db, "progressSummaries/s1"), stats({ quests: { ...createProgress(), ...over } }));
    const active = (objectives: Record<string, unknown>, found = {}) => ({
      startedAt: 1,
      objectives,
      found,
    });
    for (const over of [
      { extra: "x" },
      { version: 2 },
      { updatedAt: 5 },
      { unlockedAreas: ["gerbang-aljabar"] },
      { rewards: { xp: { total: 0, bySource: {} }, items: ["pedang"], badges: [] } },
      { completed: { "misi-palsu": 1 } },
      { completed: { [Q1]: "kemarin" } },
      { active: { "misi-palsu": active({}) } },
      { active: { [Q1]: active({ "sapa-guru": 2 }) } },
      { active: { [Q1]: active({ sampah: 1 }) } },
      { active: { [Q1]: { ...active({}), catatan: "x".repeat(1000) } } },
      { active: { [Q3]: active({}, { "kumpul-kristal": ["palsu"] }) } },
      { checkpoint: { x: 500, z: 0, areaId: null } },
      { checkpoint: { x: 0, z: 0, areaId: "x".repeat(100) } },
      { checkpoint: { x: 0, z: 0 } },
    ]) {
      await assertFails(invalid(over));
    }
    await assertFails(invalid({ completed: { [Q1]: 1 }, active: { [Q1]: active({}) } }));
  });
});

describe("submissions", () => {
  const ids = [1, 2, 3, 4, 5].map((n) => `alj-unsur-1-0${n}`);
  const entry = (over: Record<string, unknown> = {}) => ({
    uid: "s1",
    kind: "latihan-mandiri",
    attempt: 1,
    verificationMode: "client-spark",
    subtopic: "unsur-aljabar",
    difficulty: 1,
    bankVersion: 1,
    questionIds: ids,
    outcomes: ["correct", "incorrect", "skipped", "correct", "skipped"],
    score: 2,
    createdAt: serverTimestamp(),
    ...over,
  });
  const at = (db: ReturnType<typeof asUser>, id = "spark_unsur-aljabar_1_1_s1") =>
    doc(db, `submissions/${id}`);
  const anonymous = () =>
    env.authenticatedContext("s1", { firebase: { sign_in_provider: "anonymous" } }).firestore();
  const seed = () => env.withSecurityRulesDisabled((ctx) => setDoc(at(ctx.firestore()), entry()));

  it("ID acak lama tetap terbaca, slot palsu dan klik cepat ditolak", async () => {
    const db = asUser("s1");
    await env.withSecurityRulesDisabled((ctx) =>
      setDoc(doc(ctx.firestore(), "submissions/legacy"), entry()),
    );
    await assertSucceeds(getDoc(at(db, "legacy")));
    await assertFails(setDoc(at(db, "random"), entry()));
    await assertFails(setDoc(at(db, "spark_unsur-aljabar_1_3_s1"), entry({ attempt: 3 })));
    const second = at(db, "spark_unsur-aljabar_1_2_s1");
    await assertFails(setDoc(second, entry({ attempt: 2 })));
    await setDoc(at(db), entry());
    await assertFails(setDoc(second, entry({ attempt: 2 })));
    await assertFails(setDoc(at(db), entry()));
  });
  it("slot valid tetap privat dan wajib milik siswa aktif", async () => {
    await assertFails(setDoc(at(anonymous()), entry()));
    await assertFails(setDoc(at(asUser("s2")), entry()));
    await updateDoc(doc(asUser("admin", ADMIN), "users/s1"), { isActive: false });
    await assertFails(setDoc(at(asUser("s1")), entry()));
  });
  it("klien tidak dapat memberi tanda verifikasi server", async () => {
    await assertFails(setDoc(at(asUser("s1")), entry({ verified: true })));
  });
  it("pemilik membuat dan membaca miliknya", async () => {
    await assertSucceeds(setDoc(at(asUser("s1")), entry()));
    await assertSucceeds(getDoc(at(asUser("s1"))));
    await assertSucceeds(
      getDocs(query(collection(asUser("s1"), "submissions"), where("uid", "==", "s1"))),
    );
  });

  it("menerima semua subbab dan tingkat, urutan soal bebas", async () => {
    const geoIds = [1, 2, 3, 4, 5].map((n) => `geo-angle-1-0${n}`);
    await assertFails(getDoc(at(asUser("s1"), "spark_sudut_1_1_s2")));
    await assertFails(
      setDoc(
        at(asUser("s1"), "spark_sudut_1_1_s1"),
        entry({ subtopic: "sudut", questionIds: ids }),
      ),
    );
    await assertFails(setDoc(at(asUser("s1")), entry({ questionIds: geoIds })));
    await assertFails(
      setDoc(
        at(asUser("s1"), "spark_sudut_1_3_s1"),
        entry({ subtopic: "sudut", attempt: 3, questionIds: geoIds }),
      ),
    );
    const groups = [
      ["alj", "unsur-aljabar", "unsur"],
      ["alj", "operasi-aljabar", "operasi"],
      ["alj", "pemodelan-aljabar", "model"],
      ["geo", "sudut", "angle"],
      ["geo", "sebangun", "scale"],
      ["geo", "segitiga", "triangle"],
    ] as const;
    for (const [domain, subtopic, code] of groups) {
      for (const difficulty of [1, 2, 3]) {
        const questionIds = [25, 11, 6, 2, 4].map(
          (n) => `${domain}-${code}-${difficulty}-${String(n).padStart(2, "0")}`,
        );
        const ref = at(
          asUser("s1"),
          slotId("s1", { subtopic, difficulty: difficulty as 1 | 2 | 3 }, 1),
        );
        await assertSucceeds(getDoc(ref));
        await assertSucceeds(setDoc(ref, entry({ subtopic, difficulty, questionIds })));
      }
    }
  });

  it("lintas uid, anonim, dan tanpa login ditolak", async () => {
    await seed();
    await assertFails(getDoc(at(asUser("s2"))));
    await assertFails(getDocs(collection(asUser("s2"), "submissions")));
    await assertFails(
      getDocs(query(collection(asUser("s2"), "submissions"), where("uid", "==", "s1"))),
    );
    await assertFails(setDoc(at(asUser("s2"), "b"), entry()));
    await assertFails(getDoc(at(anonymous())));
    await assertFails(setDoc(at(anonymous(), "b"), entry()));
    const guest = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(guest, "submissions/a")));
    await assertFails(setDoc(doc(guest, "submissions/b"), entry()));
  });

  it("admin membaca semua, tanpa membuat riwayat", async () => {
    await seed();
    const admin = () => asUser("admin1", ADMIN);
    await assertSucceeds(getDoc(at(admin())));
    await assertSucceeds(getDocs(collection(admin(), "submissions")));
    await assertFails(setDoc(at(admin(), "b"), entry({ uid: "admin1" })));
    await assertFails(setDoc(at(admin(), "c"), entry()));
  });

  it("hanya-tambah: ubah dan hapus ditolak, termasuk admin", async () => {
    await seed();
    for (const db of [asUser("s1"), asUser("admin1", ADMIN)]) {
      await assertFails(updateDoc(at(db), { score: 2 }));
      await assertFails(setDoc(at(db), entry()));
      await assertFails(deleteDoc(at(db)));
    }
  });

  it("menolak bentuk, tipe, ukuran, skor, id, dan waktu yang salah", async () => {
    const bad: Record<string, unknown>[] = [
      { extra: 1 },
      { kind: "nilai-resmi" },
      { subtopic: "geometri" },
      { subtopic: 1 },
      { difficulty: 4 },
      { difficulty: "1" },
      { bankVersion: 2 },
      { questionIds: ids.slice(0, 4) },
      { questionIds: [...ids, "alj-unsur-1-01"] },
      { questionIds: [ids[0], ids[0], ids[2], ids[3], ids[4]] },
      { questionIds: [...ids.slice(0, 4), "alj-unsur-2-01"] },
      { questionIds: "alj-unsur-1-01" },
      { outcomes: ["correct", "correct"] },
      { outcomes: ["correct", "correct", "skipped", "skipped", "lain"] },
      { outcomes: ["skipped", "skipped", "skipped", "skipped", "skipped"], score: 0 },
      { outcomes: { 0: "correct" } },
      { score: 3 },
      { score: -1 },
      { score: "2" },
      { createdAt: new Date(2020, 0, 1) },
      { email: "s1@gmail.com" },
    ];
    for (const over of bad) await assertFails(setDoc(at(asUser("s1")), entry(over)));
    const missing: Record<string, unknown> = entry();
    delete missing.score;
    await assertFails(setDoc(at(asUser("s1")), missing));
  });
});

describe("Papan peringkat", () => {
  const row = {
    publicUsername: "Aljabar-7K4M2",
    avatar: { preset: "explorer", skin: "#abcdef", shirt: "#123456" },
    xp: 50,
    visible: true,
  };
  const board = (db: ReturnType<typeof asUser>, n = 10) =>
    getDocs(
      query(
        collection(db, "leaderboard"),
        where("visible", "==", true),
        orderBy("xp", "desc"),
        limit(n),
      ),
    );
  beforeEach(async () =>
    env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, "users/s1"), studentDoc("s1"));
      await setDoc(doc(db, "users/s2"), studentDoc("s2", { isActive: false }));
      await setDoc(doc(db, "leaderboard/random"), row);
    }),
  );
  it("daftar dibatasi untuk siswa aktif dan admin", async () => {
    const db = asUser("s1");
    await assertSucceeds(board(db));
    await assertSucceeds(board(asUser("admin", ADMIN)));
    await assertFails(board(db, 11));
    await assertFails(getDocs(query(collection(db, "leaderboard"), where("visible", "==", true))));
    await assertFails(getDocs(collection(db, "leaderboard")));
    await assertFails(getDoc(doc(db, "leaderboard/random")));
    await assertFails(getDoc(doc(db, "leaderboardKeys/s1")));
    await assertFails(board(asUser("s2")));
    await assertFails(board(asUser("unknown")));
    await assertFails(board(env.unauthenticatedContext().firestore()));
    await assertFails(
      board(
        env.authenticatedContext("s1", { firebase: { sign_in_provider: "anonymous" } }).firestore(),
      ),
    );
  });
  it("bahkan admin klien tidak dapat menulis skor", async () => {
    for (const db of [asUser("s1"), asUser("admin", ADMIN)]) {
      await assertFails(setDoc(doc(db, "leaderboard/new"), row));
      await assertFails(updateDoc(doc(db, "leaderboard/random"), { xp: 999 }));
      await assertFails(deleteDoc(doc(db, "leaderboard/random")));
      await assertFails(setDoc(doc(db, "leaderboardKeys/s1"), { id: "random" }));
    }
  });
  it("hanya admin dapat mengganti sakelar", async () => {
    const db = asUser("s1"),
      config = doc(asUser("admin", ADMIN), "settings/leaderboard");
    await assertFails(setDoc(doc(db, "settings/leaderboard"), { enabled: true }));
    await assertFails(setDoc(config, { enabled: true, extra: 1 }));
    await assertFails(setDoc(config, { enabled: 1 }));
    await assertSucceeds(setDoc(config, { enabled: false }));
    await assertSucceeds(getDoc(doc(db, "settings/leaderboard")));
    await assertFails(board(db));
    await assertSucceeds(setDoc(config, { enabled: true }));
    await assertSucceeds(board(db));
  });
});
describe("Creator Shop", () => {
  it("hanya pemilik dapat menyimpan tampilan yang cocok", async () => {
    const db = asUser("s1"),
      ref = doc(db, "outfits/s1");
    await assertSucceeds(
      setDoc(ref, { head: "head_free", armor: "armor_free", body: "body_free" }),
    );
    await assertFails(getDoc(doc(asUser("s2"), "outfits/s1")));
    await assertFails(setDoc(doc(asUser("s2"), "outfits/s1"), {}));
    for (const data of [
      { body: "head_free" },
      { xp: 1 },
      { armor: "armor_free", costume: "costume_free" },
      { price: 0 },
      { head: "head_prism" },
    ])
      await assertFails(setDoc(ref, data));
    await assertSucceeds(setDoc(ref, {}));
  });
  it("hak milik hanya dari server", async () => {
    const db = asUser("s1"),
      ref = doc(db, "inventory/s1"),
      data = { items: ["head_prism"] };
    await assertFails(setDoc(ref, data));
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "inventory/s1"), data);
    });
    await assertSucceeds(getDoc(ref));
    await assertFails(getDoc(doc(asUser("s2"), "inventory/s1")));
    await assertSucceeds(setDoc(doc(db, "outfits/s1"), { head: "head_prism" }));
    await assertFails(setDoc(doc(db, "outfits/s1"), { shoes: "shoes_prism" }));
    await assertFails(deleteDoc(ref));
  });
});

it("progres kelas dapat dibaca Master Admin per UID, siswa lain ditolak", async () => {
  const path = "progressSummaries/s1";
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), path), { mastered: [], xp: { total: 0 } });
  });
  const admin = asUser("master", ADMIN);
  await assertSucceeds(getDoc(doc(admin, path)));
  await assertSucceeds(getDoc(doc(asUser("s1"), path)));
  await assertFails(getDoc(doc(asUser("s2"), path)));
  await assertFails(getDoc(doc(asUser("fake", ADMIN, false), path)));
  await assertFails(getDocs(collection(admin, "progressSummaries")));
  await assertFails(updateDoc(doc(admin, path), { xp: { total: 10 } }));
});

it("remedial hanya diterbitkan admin dan hasil terbatas ke siswa pemilik dalam urutan tahap", async () => {
  const admin = asUser("master", ADMIN),
    own = asUser("s1"),
    other = asUser("s2");
  const key = "schoolAssignments/s1/tasks/task";
  const item = {
    kind: "remedial",
    subtopic: "sudut",
    difficulty: 2,
    bankVersion: 1,
    status: "open",
    before: [1, 2, 3, 4, 5].map((n) => "geo-angle-2-0" + n),
    after: [6, 7, 8, 9, 10].map((n) => "geo-angle-2-" + String(n).padStart(2, "0")),
    createdAt: serverTimestamp(),
    due: new Date(Date.now() + 600000),
  };
  const result = {
    createdAt: serverTimestamp(),
    source: "client-spark",
    outcomes: ["correct", "incorrect", "incorrect", "incorrect", "skipped"],
  };
  await assertFails(setDoc(doc(own, key), item));
  await assertFails(setDoc(doc(admin, key), { ...item, after: item.before }));
  await assertSucceeds(setDoc(doc(admin, key), item));
  await assertSucceeds(getDoc(doc(own, key)));
  await assertFails(getDoc(doc(other, key)));
  await assertFails(getDocs(collection(other, "schoolAssignments/s1/tasks")));
  await assertFails(setDoc(doc(own, key + "/attempts/akhir"), result));
  await assertFails(setDoc(doc(other, key + "/attempts/awal"), result));
  await assertFails(setDoc(doc(own, key + "/attempts/awal"), { ...result, xp: 200 }));
  await assertSucceeds(setDoc(doc(own, key + "/attempts/awal"), result));
  await assertFails(setDoc(doc(own, key + "/attempts/awal"), result));
  await assertSucceeds(setDoc(doc(own, key + "/attempts/akhir"), result));
  await assertSucceeds(getDoc(doc(admin, key + "/attempts/akhir")));
  await assertFails(getDoc(doc(other, key + "/attempts/akhir")));
  await assertFails(updateDoc(doc(own, key), { status: "closed" }));
  await assertSucceeds(updateDoc(doc(admin, key), { status: "closed" }));
  await assertSucceeds(
    setDoc(doc(admin, key + "-pengayaan"), { ...item, kind: "pengayaan", before: [] }),
  );
  await assertFails(setDoc(doc(own, key + "-pengayaan/attempts/awal"), result));
  await assertSucceeds(setDoc(doc(own, key + "-pengayaan/attempts/pengayaan"), result));
});

it("hanya admin terverifikasi dapat mengunci dan melanjutkan penghapusan siswa", async () => {
  const admin = asUser("master", ADMIN),
    owner = asUser("s1");
  const mark = "privacyDeletions/s1",
    profile = "publicProfiles/s1",
    user = "users/s1";
  const record = { status: "locked", updatedAt: serverTimestamp() };
  await assertFails(getDoc(doc(owner, mark)));
  await assertFails(setDoc(doc(asUser("fake", ADMIN, false), mark), record));
  await assertFails(setDoc(doc(admin, mark), record));
  await assertFails(deleteDoc(doc(admin, profile)));
  const b = writeBatch(admin);
  b.update(doc(admin, user), { isActive: false });
  b.set(doc(admin, mark), record);
  await assertSucceeds(b.commit());
  await assertFails(deleteDoc(doc(owner, profile)));
  await assertFails(updateDoc(doc(admin, user), { isActive: true }));
  await assertFails(updateDoc(doc(owner, profile), { updatedAt: serverTimestamp() }));
  await assertFails(
    updateDoc(doc(admin, mark), { status: "firestore_done", updatedAt: serverTimestamp() }),
  );
  await assertSucceeds(deleteDoc(doc(admin, profile)));
  // Simulasi jeda setelah batch pertama. Penanda tetap tersimpan.
  await assertSucceeds(getDoc(doc(admin, mark)));
  await assertSucceeds(deleteDoc(doc(admin, user)));
  await assertFails(setDoc(doc(owner, user), studentDoc("s1")));
  await assertFails(setDoc(doc(admin, user), studentDoc("s1")));
  await assertSucceeds(
    updateDoc(doc(admin, mark), { status: "firestore_done", updatedAt: serverTimestamp() }),
  );
  await assertSucceeds(
    updateDoc(doc(admin, mark), { status: "closed", updatedAt: serverTimestamp() }),
  );
  await assertFails(deleteDoc(doc(admin, mark)));
});
