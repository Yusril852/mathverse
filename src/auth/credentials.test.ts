import { describe, expect, it } from "vitest";
import {
  toLoginEmail,
  validateActivationCode,
  validateNickname,
  validatePassword,
  validateUsername,
} from "./credentials";

describe("credentials", () => {
  it("username valid dan tidak valid", () => {
    expect(validateUsername("budi_7")).toBeNull();
    expect(validateUsername("  Budi_7 ")).toBeNull();
    expect(validateUsername("7budi")).not.toBeNull();
    expect(validateUsername("ab")).not.toBeNull();
    expect(validateUsername("budi@x.com")).not.toBeNull();
  });
  it("nama panggilan dan kata sandi", () => {
    expect(validateNickname("A")).not.toBeNull();
    expect(validateNickname("Rajawali")).toBeNull();
    expect(validatePassword("1234567")).not.toBeNull();
    expect(validatePassword("12345678")).toBeNull();
  });
  it("kode aktivasi tanpa huruf membingungkan", () => {
    expect(validateActivationCode("abcd2345")).toBeNull();
    expect(validateActivationCode("ABCDEFG0")).not.toBeNull();
  });
  it("email login", () => {
    expect(toLoginEmail(" Budi_7 ", true)).toBe("budi_7@siswa.mathverse.app");
    expect(toLoginEmail("Guru@Sekolah.id", false)).toBe("guru@sekolah.id");
  });
});
