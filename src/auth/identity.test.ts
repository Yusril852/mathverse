import { describe, expect, it } from "vitest";
import { isAdminIdentity } from "./identity";

describe("isAdminIdentity", () => {
  it("menerima email admin terverifikasi, tidak peka huruf besar", () => {
    expect(isAdminIdentity("ysril852@gmail.com", true)).toBe(true);
    expect(isAdminIdentity(" YSRIL852@Gmail.com ", true)).toBe(true);
  });
  it("menolak email admin yang belum terverifikasi", () => {
    expect(isAdminIdentity("ysril852@gmail.com", false)).toBe(false);
    expect(isAdminIdentity("ysril852@gmail.com", undefined)).toBe(false);
  });
  it("menolak email lain dan nilai kosong", () => {
    expect(isAdminIdentity("siswa@gmail.com", true)).toBe(false);
    expect(isAdminIdentity("xysril852@gmail.com", true)).toBe(false);
    expect(isAdminIdentity(null, true)).toBe(false);
  });
});
