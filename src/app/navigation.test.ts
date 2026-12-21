import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FEATURE_FLAGS, type Flags } from "./featureFlags";
import { NAV_ITEMS, visibleNav } from "./navigation";
import { IMPLEMENTED_PATHS } from "./routes";

const allOff: Flags = {
  hub: false,
  systemStatus: false,
  installPrompt: false,
  questJournal: false,
  achievements: false,
  leaderboard: false,
  creatorShop: false,
};

describe("navigasi", () => {
  it("tidak ada tautan mati: setiap item yang tampil menuju rute yang ada", () => {
    for (const role of ["student", "admin"] as const) {
      for (const item of visibleNav(role)) expect(IMPLEMENTED_PATHS).toContain(item.to);
    }
  });
  it("fitur yang belum dibangun tersembunyi lewat flag", () => {
    const ids = visibleNav("student").map((i) => i.id);
    expect(ids).not.toContain("quests");
    expect(ids).not.toContain("shop");
    expect(ids).not.toContain("leaderboard");
  });
  it("siswa tidak melihat menu admin; admin tidak melihat menu siswa", () => {
    expect(visibleNav("student").map((i) => i.id)).not.toContain("admin-home");
    expect(visibleNav("student").map((i) => i.id)).not.toContain("status");
    expect(visibleNav("admin").map((i) => i.id)).not.toContain("student-home");
  });
  it("mematikan flag menyembunyikan item", () => {
    expect(visibleNav("student", allOff).map((i) => i.id)).toEqual(["student-home"]);
  });
  it("tidak ada shell Teacher/Guardian (hanya 2 peran)", () => {
    expect(
      NAV_ITEMS.some((i) => /teacher|guardian|guru|wali/i.test(`${i.id} ${i.label} ${i.to}`)),
    ).toBe(false);
  });
  it("flag yang aktif hanya untuk fitur yang sudah ada rutenya", () => {
    for (const item of NAV_ITEMS)
      if (item.flag && FEATURE_FLAGS[item.flag]) expect(IMPLEMENTED_PATHS).toContain(item.to);
  });
});

describe("PWA", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as {
    name: string;
    start_url: string;
    display: string;
    icons: { src: string; sizes: string; purpose?: string }[];
  };
  it("manifest memuat field wajib dan ikon 192/512 serta maskable", () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    expect(manifest.icons.some((i) => i.purpose === "maskable")).toBe(true);
  });
  it("file ikon yang dirujuk ada", () => {
    for (const i of manifest.icons) expect(() => readFileSync(`public${i.src}`)).not.toThrow();
  });
  it("index.html menautkan manifest dan ikon", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain('rel="manifest"');
    expect(html).toContain("apple-touch-icon");
  });
});
