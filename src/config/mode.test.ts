import { describe, expect, it } from "vitest";
import { readStoredMode, resolveMode, saveMode } from "./mode";

describe("mode Hub", () => {
  it("tanpa WebGL selalu 2D, apa pun pilihannya", () => {
    expect(resolveMode("3d", "3d", false)).toBe("2d");
    expect(resolveMode(null, null, false)).toBe("2d");
  });

  it("default 3D; URL mengalahkan pilihan tersimpan", () => {
    expect(resolveMode(null, null, true)).toBe("3d");
    expect(resolveMode(null, "2d", true)).toBe("2d");
    expect(resolveMode("3d", "2d", true)).toBe("3d");
    expect(resolveMode("ngawur", "ngawur", true)).toBe("3d");
  });

  it("menyimpan dan membaca pilihan, tahan penyimpanan yang diblokir", () => {
    const m = new Map<string, string>();
    const store = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
    };
    saveMode(() => store, "2d");
    expect(readStoredMode(() => store)).toBe("2d");
    const blocked = () => {
      throw new Error("diblokir");
    };
    expect(readStoredMode(blocked)).toBeNull();
    expect(() => saveMode(blocked, "2d")).not.toThrow();
  });
});
