import { describe, expect, it } from "vitest";
import {
  defaultQuality,
  getQualityPreset,
  parseQuality,
  readStoredQuality,
  resolveQuality,
  saveQuality,
} from "./quality";

const memoryStore = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};

describe("quality", () => {
  it("parseQuality hanya menerima tiga level", () => {
    expect(parseQuality("low")).toBe("low");
    expect(parseQuality("ultra")).toBeNull();
    expect(parseQuality(null)).toBeNull();
  });

  it("preset low lebih ringan daripada high", () => {
    expect(getQualityPreset("low").pixelRatio).toBeLessThan(getQualityPreset("high").pixelRatio);
    expect(getQualityPreset("low").fogFar).toBeLessThan(getQualityPreset("high").fogFar);
  });

  it("default rendah hanya untuk RAM kecil", () => {
    expect(defaultQuality(1)).toBe("low");
    expect(defaultQuality(2)).toBe("low");
    expect(defaultQuality(4)).toBe("medium");
    expect(defaultQuality(undefined)).toBe("medium");
  });

  it("prioritas: URL, lalu tersimpan, lalu default", () => {
    expect(resolveQuality("high", "low", 2)).toBe("high");
    expect(resolveQuality("ngawur", "high", 2)).toBe("high");
    expect(resolveQuality(null, "ngawur", 2)).toBe("low");
  });

  it("menyimpan dan membaca pilihan", () => {
    const store = memoryStore();
    expect(readStoredQuality(() => store)).toBeNull();
    saveQuality(() => store, "high");
    expect(readStoredQuality(() => store)).toBe("high");
  });

  it("tidak melempar error bila penyimpanan diblokir", () => {
    const blocked = () => {
      throw new Error("diblokir");
    };
    expect(readStoredQuality(blocked)).toBeNull();
    expect(() => saveQuality(blocked, "low")).not.toThrow();
  });
});
