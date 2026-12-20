import { describe, expect, it } from "vitest";
import { generatePublicUsername, SUFFIX_ALPHABET } from "./publicUsername";

const fixed = (b: number[]) => () => Uint8Array.from(b);

describe("generatePublicUsername", () => {
  it("berformat Kata-XXXXX dengan alfabet aman", () => {
    for (let i = 0; i < 500; i++) {
      const u = generatePublicUsername("AbC123xyz987uid");
      expect(u).toMatch(/^[A-Za-z]+-[23456789A-HJ-NP-Z]{5}$/);
      expect(u).not.toMatch(/[01IO]$/);
    }
  });
  it("deterministik untuk entropi dan uid yang sama", () => {
    const r = fixed([1, 2, 3, 4, 5, 6]);
    expect(generatePublicUsername("uid-aaaaa", r)).toBe(generatePublicUsername("uid-aaaaa", r));
  });
  it("uid berbeda menghasilkan akhiran berbeda walau entropi sama", () => {
    const r = fixed([9, 9, 9, 9, 9, 3]);
    expect(generatePublicUsername("user-AAAAA", r)).not.toBe(
      generatePublicUsername("user-BCDEF", r),
    );
  });
  it("alfabet tidak memuat karakter ambigu", () => {
    expect(SUFFIX_ALPHABET).not.toMatch(/[01IO]/);
    expect(new Set(SUFFIX_ALPHABET).size).toBe(SUFFIX_ALPHABET.length);
  });
  it("uid pendek tetap aman", () => {
    expect(generatePublicUsername("ab", fixed([0, 0, 0, 0, 0, 0]))).toMatch(/^[A-Za-z]+-.{5}$/);
  });
});
