import { describe, expect, it } from "vitest";
import { validateOnboarding, type OnboardingInput } from "./onboarding";

const base: OnboardingInput = {
  schoolType: "smpn3kaliwungu",
  schoolName: "",
  classId: "7A",
  fullName: "BUDI SANTOSO",
  isUnlistedName: false,
};

describe("validateOnboarding", () => {
  it("menerima data SMPN 3 Kaliwungu yang lengkap", () => {
    expect(validateOnboarding(base)).toBeNull();
  });
  it("menolak kelas di luar 7A-7F untuk SMPN 3", () => {
    expect(validateOnboarding({ ...base, classId: "8A" })).not.toBeNull();
    expect(validateOnboarding({ ...base, classId: "" })).not.toBeNull();
  });
  it("sekolah lain wajib nama sekolah, kelas, nama", () => {
    const o: OnboardingInput = {
      schoolType: "other",
      schoolName: "SMP Merdeka",
      classId: "7 B",
      fullName: "Sari",
      isUnlistedName: true,
    };
    expect(validateOnboarding(o)).toBeNull();
    expect(validateOnboarding({ ...o, schoolName: " " })).not.toBeNull();
    expect(validateOnboarding({ ...o, fullName: "A" })).not.toBeNull();
  });
  it("spasi berlebih tidak dihitung", () => {
    expect(validateOnboarding({ ...base, fullName: "  A   " })).not.toBeNull();
  });
});
