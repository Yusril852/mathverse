import { describe, expect, it } from "vitest";
import { GROUP_ROLES, hasRole, isRole, roleHome } from "./permissions";

describe("permissions", () => {
  it("setiap peran punya beranda sendiri", () => {
    expect(roleHome("student")).toBe("/student");
    expect(roleHome("schoolAdmin")).toBe("/admin");
    expect(roleHome("guardian")).toBe("/guardian");
  });
  it("hasRole menolak peran kosong dan peran lain", () => {
    expect(hasRole(undefined, ["teacher"])).toBe(false);
    expect(hasRole("student", ["teacher"])).toBe(false);
    expect(hasRole("teacher", ["teacher"])).toBe(true);
  });
  it("isRole menolak nilai asing", () => {
    expect(isRole("hacker")).toBe(false);
    expect(isRole("toString")).toBe(false);
    expect(isRole("teacher")).toBe(true);
  });
  it("tab admin menerima schoolAdmin dan superAdmin saja", () => {
    expect(GROUP_ROLES.admin).toEqual(["schoolAdmin", "superAdmin"]);
  });
});
