import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { get, ref, remove, set } from "firebase/database";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;
const good = { x: 1.5, y: 0, z: -3, rotY: 1.2, anim: "walk", t: 1_760_000_000_000 };
const db = (uid: string) => env.authenticatedContext(uid).database();
const node = (uid: string, world = "hub") => `presence/${world}/${uid}`;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-mathverse-payments",
    database: { rules: readFileSync("database.rules.json", "utf8") },
  });
});
afterAll(async () => {
  await env.cleanup();
});
beforeEach(async () => {
  await env.clearDatabase();
});

describe("RTDB presence", () => {
  it("pengguna anonim tidak bisa membaca atau menulis", async () => {
    const anon = env.unauthenticatedContext().database();
    await assertFails(get(ref(anon, "presence/hub")));
    await assertFails(set(ref(anon, node("a")), good));
  });

  it("pengguna login bisa menulis node sendiri dan semua yang login bisa membaca", async () => {
    await assertSucceeds(set(ref(db("a"), node("a")), good));
    await assertSucceeds(get(ref(db("b"), "presence/hub")));
  });

  it("tidak bisa menulis atau menghapus node milik orang lain", async () => {
    await assertSucceeds(set(ref(db("a"), node("a")), good));
    await assertFails(set(ref(db("b"), node("a")), good));
    await assertFails(remove(ref(db("b"), node("a"))));
  });

  it("pemilik bisa menghapus node sendiri", async () => {
    await assertSucceeds(set(ref(db("a"), node("a")), good));
    await assertSucceeds(remove(ref(db("a"), node("a"))));
  });

  it("menolak field tambahan (mis. nama atau email) dan field yang hilang", async () => {
    await assertFails(set(ref(db("a"), node("a")), { ...good, email: "x@gmail.com" }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, name: "Budi" }));
    const tanpaT: Record<string, unknown> = { ...good };
    delete tanpaT.t;
    await assertFails(set(ref(db("a"), node("a")), tanpaT));
  });

  it("menolak nilai di luar batas atau bertipe salah", async () => {
    await assertFails(set(ref(db("a"), node("a")), { ...good, x: 99 }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, y: 100 }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, rotY: 9 }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, anim: "terbang" }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, x: "1" }));
    await assertFails(set(ref(db("a"), node("a")), { ...good, t: -1 }));
  });

  it("hanya dunia hub yang diterima dan jalur lain tertutup", async () => {
    await assertFails(set(ref(db("a"), node("a", "dunia-lain")), good));
    await assertFails(set(ref(db("a"), "lain/a"), good));
    await assertFails(get(ref(db("a"), "lain")));
  });
});
