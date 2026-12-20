import { describe, expect, it } from "vitest";
import { isRole, resolveHome } from "./permissions";

const ok = { isActive: true, onboardingCompleted: true };

describe("resolveHome", () => {
  it("admin selalu ke /admin", () => {
    expect(resolveHome({ isAdmin: true, profile: null })).toBe("/admin");
    expect(resolveHome({ isAdmin: true, profile: ok })).toBe("/admin");
  });
  it("siswa baru (tanpa profil) dipaksa onboarding", () => {
    expect(resolveHome({ isAdmin: false, profile: null })).toBe("/onboarding");
    expect(
      resolveHome({ isAdmin: false, profile: { isActive: true, onboardingCompleted: false } }),
    ).toBe("/onboarding");
  });
  it("akun nonaktif ke /inactive", () => {
    expect(
      resolveHome({ isAdmin: false, profile: { isActive: false, onboardingCompleted: true } }),
    ).toBe("/inactive");
  });
  it("siswa aktif ke /student", () => {
    expect(resolveHome({ isAdmin: false, profile: ok })).toBe("/student");
  });
});

describe("isRole", () => {
  it("hanya admin dan student", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("student")).toBe(true);
    expect(isRole("teacher")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
