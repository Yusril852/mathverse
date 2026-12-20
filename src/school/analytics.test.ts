import { describe, expect, it } from "vitest";
import type { UserProfile } from "@/types";
import { countPerClass, findDuplicateUids } from "./analytics";

const mk = (uid: string, o: Partial<UserProfile> = {}): UserProfile => ({
  uid,
  email: `${uid}@x.id`,
  role: "student",
  school: "SMP Negeri 3 Kaliwungu",
  schoolType: "smpn3kaliwungu",
  classId: "7A",
  fullName: "NAMA SATU",
  isUnlistedName: false,
  publicUsername: "Aljabar-AAAAA",
  isActive: true,
  onboardingCompleted: true,
  ...o,
});

describe("findDuplicateUids", () => {
  it("menandai dua akun aktif dengan identitas sama (abaikan huruf besar dan spasi)", () => {
    const d = findDuplicateUids([
      mk("a"),
      mk("b", { fullName: " nama  satu " }),
      mk("c", { fullName: "LAIN" }),
    ]);
    expect([...d].sort()).toEqual(["a", "b"]);
  });
  it("tidak menghitung akun nonaktif atau kelas berbeda", () => {
    expect(
      findDuplicateUids([mk("a"), mk("b", { isActive: false }), mk("c", { classId: "7B" })]).size,
    ).toBe(0);
  });
});

describe("countPerClass", () => {
  it("memisahkan per kelas dan sekolah lain", () => {
    const r = countPerClass([
      mk("a"),
      mk("b", { classId: "7C" }),
      mk("c", { schoolType: "other", school: "SMP X" }),
    ]);
    expect(r.perClass["7A"]).toBe(1);
    expect(r.perClass["7C"]).toBe(1);
    expect(r.other).toBe(1);
  });
});
