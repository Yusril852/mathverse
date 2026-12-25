import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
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
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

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
      await setDoc(
        doc(db, `publicProfiles/${uid}`),
        publicDoc(uid, `Prisma-${uid.toUpperCase()}ABC`),
      );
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

describe("playerProgress", () => {
  const Q1 = "hub-selamat-datang";
  const Q2 = "hub-jelajah";
  const Q3 = "hub-kristal-angka";

  const progress = (completed: Record<string, number> = {}, total = 0, over = {}) => ({
    version: 1,
    active: {},
    completed,
    unlockedAreas: [],
    rewards: { xp: { total, bySource: total ? { quest: total } : {} }, items: [], badges: [] },
    checkpoint: null,
    updatedAt: serverTimestamp(),
    ...over,
  });
  const mine = (uid = "s1") => doc(asUser(uid), `playerProgress/${uid}`);
  const seed = (data: Record<string, unknown>) =>
    env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "playerProgress/s1"), data));

  it("pemilik membaca dokumen kosong, membuat, lalu memperbarui", async () => {
    await assertSucceeds(getDoc(mine()));
    await assertSucceeds(setDoc(mine(), progress()));
    await assertSucceeds(setDoc(mine(), progress({ [Q1]: 1 }, 10)));
    await assertSucceeds(getDoc(mine()));
  });

  it("menerima progres aktif dan checkpoint yang sah", async () => {
    const active = {
      [Q3]: {
        startedAt: 5,
        objectives: { "kumpul-kristal": 2 },
        found: { "kumpul-kristal": ["kristal-angka-1", "kristal-angka-2"] },
      },
    };
    await assertSucceeds(
      setDoc(
        mine(),
        progress({ [Q1]: 1, [Q2]: 2 }, 30, {
          active,
          checkpoint: { x: -13.25, z: 3, areaId: null },
        }),
      ),
    );
  });

  it("lintas uid dan tanpa login ditolak", async () => {
    await seed(progress());
    await assertFails(getDoc(doc(asUser("s2"), "playerProgress/s1")));
    await assertFails(setDoc(doc(asUser("s2"), "playerProgress/s1"), progress()));
    const anon = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, "playerProgress/s1")));
    await assertFails(setDoc(doc(anon, "playerProgress/s1"), progress()));
  });

  it("login anonim ditolak walau uid cocok", async () => {
    const db = env
      .authenticatedContext("a1", { firebase: { sign_in_provider: "anonymous", identities: {} } })
      .firestore();
    await assertFails(getDoc(doc(db, "playerProgress/a1")));
    await assertFails(setDoc(doc(db, "playerProgress/a1"), progress()));
  });

  it("admin hanya membaca milik orang lain, tetapi boleh menyimpan progresnya sendiri", async () => {
    await seed(progress());
    const db = asUser("adm", ADMIN, true);
    await assertSucceeds(getDoc(doc(db, "playerProgress/s1")));
    await assertFails(setDoc(doc(db, "playerProgress/s1"), progress({ [Q1]: 1 }, 10)));
    await assertFails(deleteDoc(doc(db, "playerProgress/s1")));
    await assertSucceeds(setDoc(doc(db, "playerProgress/adm"), progress()));
  });

  it("pemilik tidak bisa menghapus dokumen", async () => {
    await seed(progress());
    await assertFails(deleteDoc(mine()));
  });

  it("misi selesai tidak bisa dihapus atau diulang", async () => {
    await seed(progress({ [Q1]: 1 }, 10));
    await assertFails(setDoc(mine(), progress({}, 10)));
    await assertFails(setDoc(mine(), progress({ [Q1]: 2 }, 10)));
    await assertFails(setDoc(mine(), progress({ [Q2]: 3 }, 20)));
    await assertSucceeds(setDoc(mine(), progress({ [Q1]: 1, [Q2]: 3 }, 30)));
  });

  it("XP tidak turun, tidak melompat, tidak melewati batas", async () => {
    await assertFails(setDoc(mine(), progress({}, 10)));
    await assertFails(setDoc(mine(), progress({ [Q1]: 1 }, 31)));
    await seed(progress({ [Q1]: 1 }, 10));
    await assertFails(setDoc(mine(), progress({ [Q1]: 1 }, 9)));
    await assertFails(setDoc(mine(), progress({ [Q1]: 1 }, 11)));
    await assertFails(setDoc(mine(), progress({ [Q1]: 1, [Q2]: 2 }, 41)));
    await assertFails(setDoc(mine(), progress({ [Q1]: 1, [Q2]: 2, [Q3]: 3 }, 61)));
    await assertSucceeds(setDoc(mine(), progress({ [Q1]: 1, [Q2]: 2, [Q3]: 3 }, 60)));
  });

  it("bySource.quest harus sama dengan total dan tanpa sumber lain", async () => {
    const bad = (bySource: Record<string, number>) =>
      progress({ [Q1]: 1 }, 10, {
        rewards: { xp: { total: 10, bySource }, items: [], badges: [] },
      });
    await assertFails(setDoc(mine(), bad({})));
    await assertFails(setDoc(mine(), bad({ quest: 9 })));
    await assertFails(setDoc(mine(), bad({ quest: 10, bonus: 0 })));
  });

  it("menolak bentuk, ukuran, dan nilai yang tidak sah", async () => {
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
      await assertFails(setDoc(mine(), progress({}, 0, over)));
    }
    await assertFails(setDoc(mine(), progress({ [Q1]: 1 }, 10, { active: { [Q1]: active({}) } })));
  });
});

describe("submissions", () => {
  const ids = [1, 2, 3, 4, 5].map((n) => `alj-unsur-1-0${n}`);
  const entry = (over: Record<string, unknown> = {}) => ({
    uid: "s1",
    kind: "latihan-mandiri",
    subtopic: "unsur-aljabar",
    difficulty: 1,
    bankVersion: 1,
    questionIds: ids,
    outcomes: ["correct", "incorrect", "skipped", "correct", "skipped"],
    score: 2,
    createdAt: serverTimestamp(),
    ...over,
  });
  const at = (db: ReturnType<typeof asUser>, id = "a") => doc(db, `submissions/${id}`);
  const anonymous = () =>
    env.authenticatedContext("s1", { firebase: { sign_in_provider: "anonymous" } }).firestore();
  const seed = () =>
    env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "submissions/a"), entry()));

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
    const groups = [
      ["unsur-aljabar", "unsur"],
      ["operasi-aljabar", "operasi"],
      ["pemodelan-aljabar", "model"],
    ] as const;
    for (const [subtopic, code] of groups) {
      for (const difficulty of [1, 2, 3]) {
        const questionIds = [3, 1, 5, 2, 4].map((n) => `alj-${code}-${difficulty}-0${n}`);
        await assertSucceeds(
          setDoc(
            at(asUser("s1"), `${code}${difficulty}`),
            entry({ subtopic, difficulty, questionIds }),
          ),
        );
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

  it("admin membaca semua dan hanya membuat miliknya", async () => {
    await seed();
    const admin = () => asUser("admin1", ADMIN);
    await assertSucceeds(getDoc(at(admin())));
    await assertSucceeds(getDocs(collection(admin(), "submissions")));
    await assertSucceeds(setDoc(at(admin(), "b"), entry({ uid: "admin1" })));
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

describe("Ringkasan privat", () => {
  it("hanya pemilik dapat membaca satu dokumen, tanpa akses tulis", async () => {
    const path = "progressSummaries/s1";
    await env.withSecurityRulesDisabled(async (ctx) =>
      setDoc(doc(ctx.firestore(), path), { xp: 5 }),
    );
    const owner = asUser("s1");
    await assertSucceeds(getDoc(doc(owner, path)));
    await assertFails(getDocs(collection(owner, "progressSummaries")));
    for (const db of [
      asUser("s2"),
      asUser("admin", ADMIN),
      env.unauthenticatedContext().firestore(),
    ]) {
      await assertFails(getDoc(doc(db, path)));
    }
    await assertFails(setDoc(doc(owner, path), { mastered: ["palsu"] }));
    await assertFails(updateDoc(doc(owner, path), { xp: 999 }));
    await assertFails(deleteDoc(doc(owner, path)));
    await assertFails(setDoc(doc(asUser("s2"), "progressSummaries/s2"), { xp: 999 }));
  });
});

describe("Papan peringkat", () => {
  const row = {
    publicUsername: "Aljabar-7K4M2",
    avatar: { preset: "explorer", skin: "#abcdef", shirt: "#123456" },
    xp: 50,
  };
  const board = (db: ReturnType<typeof asUser>, n = 10) =>
    getDocs(query(collection(db, "leaderboard"), orderBy("xp", "desc"), limit(n)));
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
