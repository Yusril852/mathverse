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
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, describe, it } from "vitest";

let env: RulesTestEnvironment;
const claims = (role: string, schoolId = "s1") => ({ role, schoolId });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "mathverse-rules-test",
    firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "classes/c1"), {
      schoolId: "s1",
      name: "7A",
      teacherIds: ["t1"],
      isActive: true,
    });
    await setDoc(doc(db, "classes/c2"), {
      schoolId: "s1",
      name: "7B",
      teacherIds: ["t2"],
      isActive: true,
    });
    await setDoc(doc(db, "classes/x1"), {
      schoolId: "s2",
      name: "7A",
      teacherIds: [],
      isActive: true,
    });
    await setDoc(doc(db, "users/stu1"), {
      uid: "stu1",
      role: "student",
      schoolId: "s1",
      classId: "c1",
      nickname: "Budi",
      guardianUids: ["g1"],
    });
    await setDoc(doc(db, "users/stu2"), {
      uid: "stu2",
      role: "student",
      schoolId: "s1",
      classId: "c2",
      nickname: "Sari",
      guardianUids: [],
    });
    await setDoc(doc(db, "users/t1"), {
      uid: "t1",
      role: "teacher",
      schoolId: "s1",
      nickname: "Guru",
    });
    await setDoc(doc(db, "studentInvites/ABCDEFGH"), {
      classId: "c1",
      schoolId: "s1",
      used: false,
    });
  });
});
afterAll(() => env.cleanup());

const as = (uid: string, role: string, school = "s1") =>
  env.authenticatedContext(uid, claims(role, school)).firestore();

describe("profil pengguna", () => {
  it("siswa membaca profil sendiri, bukan profil siswa lain", async () => {
    await assertSucceeds(getDoc(doc(as("stu1", "student"), "users/stu1")));
    await assertFails(getDoc(doc(as("stu1", "student"), "users/stu2")));
  });
  it("siswa hanya boleh mengubah nama panggilan", async () => {
    const db = as("stu1", "student");
    await assertSucceeds(updateDoc(doc(db, "users/stu1"), { nickname: "Budi2" }));
    await assertFails(updateDoc(doc(db, "users/stu1"), { xp: 9999 }));
    await assertFails(updateDoc(doc(db, "users/stu1"), { role: "teacher" }));
    await assertFails(updateDoc(doc(db, "users/stu1"), { classId: "c2" }));
  });
  it("tanpa login semua ditolak", async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "users/stu1")));
  });
});

describe("guru hanya mengakses kelas yang diampu", () => {
  it("guru membaca siswa di kelasnya, bukan kelas lain", async () => {
    const db = as("t1", "teacher");
    await assertSucceeds(
      getDocs(
        query(collection(db, "users"), where("schoolId", "==", "s1"), where("classId", "==", "c1")),
      ),
    );
    await assertSucceeds(getDoc(doc(db, "users/stu1")));
    await assertFails(getDoc(doc(db, "users/stu2")));
    await assertFails(
      getDocs(
        query(collection(db, "users"), where("schoolId", "==", "s1"), where("classId", "==", "c2")),
      ),
    );
  });
  it("guru membaca kelas sendiri, tidak boleh mengubah kelas", async () => {
    const db = as("t1", "teacher");
    await assertSucceeds(getDoc(doc(db, "classes/c1")));
    await assertFails(getDoc(doc(db, "classes/c2")));
    await assertFails(updateDoc(doc(db, "classes/c1"), { name: "baru" }));
  });
  it("guru membaca kode aktivasi kelasnya saja", async () => {
    await assertSucceeds(getDoc(doc(as("t1", "teacher"), "studentInvites/ABCDEFGH")));
    await assertFails(getDoc(doc(as("t2", "teacher"), "studentInvites/ABCDEFGH")));
  });
});

describe("admin sekolah", () => {
  it("membuat dan mengubah kelas di sekolahnya, bukan sekolah lain", async () => {
    const db = as("a1", "schoolAdmin");
    await assertSucceeds(
      setDoc(doc(db, "classes/new"), {
        schoolId: "s1",
        name: "7C",
        teacherIds: [],
        isActive: true,
      }),
    );
    await assertSucceeds(updateDoc(doc(db, "classes/c1"), { teacherIds: ["t1", "t3"] }));
    await assertFails(
      setDoc(doc(db, "classes/bad"), {
        schoolId: "s2",
        name: "7C",
        teacherIds: [],
        isActive: true,
      }),
    );
    await assertFails(updateDoc(doc(db, "classes/x1"), { name: "ubah" }));
    await assertFails(getDoc(doc(db, "classes/x1")));
  });
  it("tidak bisa menulis kode aktivasi atau log audit dari klien", async () => {
    const db = as("a1", "schoolAdmin");
    await assertFails(
      setDoc(doc(db, "studentInvites/ZZZZZZZZ"), { classId: "c1", schoolId: "s1" }),
    );
    await assertFails(setDoc(doc(db, "auditLogs/x"), { schoolId: "s1" }));
  });
});

describe("siswa dan wali", () => {
  it("siswa membaca kelasnya sendiri saja", async () => {
    await assertSucceeds(getDoc(doc(as("stu1", "student"), "classes/c1")));
    await assertFails(getDoc(doc(as("stu1", "student"), "classes/c2")));
  });
  it("wali membaca anaknya, bukan siswa lain", async () => {
    const db = as("g1", "guardian");
    await assertSucceeds(getDoc(doc(db, "users/stu1")));
    await assertFails(getDoc(doc(db, "users/stu2")));
  });
});
