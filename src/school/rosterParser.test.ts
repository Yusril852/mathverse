import { describe, expect, it } from "vitest";
import { parseRoster, parseRosterJson, parseRosterTxt } from "./rosterParser";

// Data sintetis. Jangan menaruh nama siswa sungguhan di repo.
const SAMPLE = `=== KELAS 7 A ===
CITRA CONTOH
ANI TESTER
ZAKI O'NEIL

=== KELAS 7 F ===
HAQ AZ-DZIKRA
M. UJI COBA
BUDI   DUA   SPASI
AINA TALITA ZAHRAN
AINIA TALITA ZAHRA
`;

describe("parseRosterTxt", () => {
  const r = parseRosterTxt(SAMPLE);
  it("menormalkan header berspasi menjadi 7A dan 7F", () => {
    expect(r.classes["7A"]).toHaveLength(3);
    expect(r.classes["7F"]).toHaveLength(5);
    expect(r.classes["7B"]).toEqual([]);
    expect(r.total).toBe(8);
  });
  it("menjaga apostrof, tanda hubung, titik; merapikan spasi", () => {
    expect(r.classes["7A"]).toContain("ZAKI O'NEIL");
    expect(r.classes["7F"]).toContain("HAQ AZ-DZIKRA");
    expect(r.classes["7F"]).toContain("M. UJI COBA");
    expect(r.classes["7F"]).toContain("BUDI DUA SPASI");
  });
  it("mengurutkan A-Z", () => {
    expect(r.classes["7A"]).toEqual(["ANI TESTER", "CITRA CONTOH", "ZAKI O'NEIL"]);
  });
  it("mempertahankan nama yang mirip", () => {
    expect(r.classes["7F"]).toContain("AINA TALITA ZAHRAN");
    expect(r.classes["7F"]).toContain("AINIA TALITA ZAHRA");
  });
  it("header tanpa spasi dan huruf kecil tetap dikenali", () => {
    expect(parseRosterTxt("===kelas 7b===\nSATU\n").classes["7B"]).toEqual(["SATU"]);
  });
  it("memberi peringatan untuk kelas asing dan nama di luar header", () => {
    const w = parseRosterTxt("NAMA LIAR\n=== KELAS 7 Z ===\nX\n").warnings;
    expect(w.length).toBe(3);
  });
  it("nama kembar persis dipertahankan dengan peringatan", () => {
    const k = parseRosterTxt("=== KELAS 7 C ===\nDUA\nDUA\n");
    expect(k.classes["7C"]).toEqual(["DUA", "DUA"]);
    expect(k.warnings.some((x) => x.includes("kembar"))).toBe(true);
  });
  it("mendukung CRLF dan BOM", () => {
    expect(parseRosterTxt("\uFEFF=== KELAS 7 D ===\r\nSATU\r\n").classes["7D"]).toEqual(["SATU"]);
  });
});

describe("parseRosterJson / parseRoster", () => {
  it("menerima objek kelas langsung atau di dalam classes", () => {
    expect(parseRosterJson('{"7A":["B","A"]}').classes["7A"]).toEqual(["A", "B"]);
    expect(parseRosterJson('{"classes":{"7 b":["X"]}}').classes["7B"]).toEqual(["X"]);
  });
  it("menolak JSON rusak", () => {
    expect(() => parseRosterJson("{rusak")).toThrow();
  });
  it("parseRoster memilih format otomatis", () => {
    expect(parseRoster('{"7A":["A"]}').total).toBe(1);
    expect(parseRoster("=== KELAS 7 A ===\nA\n").total).toBe(1);
  });
});
