import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { questionBank } from "@/learning/questionBank/all";
import { boardGroups } from "./boardData";
import { chooseSlot, slotId } from "./xp";

describe("Spark", () => {
  it("membedakan semua slot berdasarkan siswa, subbab, tingkat dan percobaan", () => {
    const ids = new Set<string>();
    for (const uid of ["u_1", "u_2"])
      for (const q of questionBank)
        for (const slot of [1, 2] as const) ids.add(slotId(uid, q, slot));
    expect(ids.size).toBe(144);
    expect(ids.has("spark_unsur-aljabar_1_2_u_1")).toBe(true);
  });
  it("menjaga jeda tiga detik termasuk retry transaksi", () => {
    expect(chooseSlot(undefined, false, 1000)).toBe(1);
    expect(chooseSlot(1000, false, 999)).toBe("cooldown");
    expect(chooseSlot(1000, false, 3999)).toBe("cooldown");
    expect(chooseSlot(1000, false, 4000)).toBe(2);
    expect(chooseSlot(1000, true, 4000)).toBe("limit");
  });
  it("membedakan sekolah, angkatan dan kelas tanpa menerbitkan nama sekolah", async () => {
    const group = (school: string, classId: string) => boardGroups({ school, classId });
    const a = await group("SMP A", "Kelas 7 A");
    expect(a).toEqual(await group("smp a", "7A"));
    const b = await group("SMP A", "7B");
    expect(a.room.isEqual(b.room)).toBe(false);
    expect(a.grade.isEqual(b.grade)).toBe(true);
    expect(a.grade.isEqual((await group("SMP A", "VIII A")).grade)).toBe(false);
    expect(a.school.isEqual((await group("SMP B", "7A")).school)).toBe(false);
  });
  it("daftar penguasaan di rules mengikuti seluruh bank per tingkat", () => {
    const rules = readFileSync("pilot/firestore.rules", "utf8");
    for (const n of [1, 2, 3]) {
      const line = rules.split("\n").find((l) => l.includes("function level" + n + "Ids()"))!;
      const ids = line.split("'")[1]!.split(",").sort();
      expect(ids).toEqual(
        questionBank
          .filter((q) => q.difficulty === n)
          .map((q) => q.id)
          .sort(),
      );
    }
  });
});
