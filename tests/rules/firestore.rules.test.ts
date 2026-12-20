import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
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
