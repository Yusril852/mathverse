import { expect, it } from "vitest";
import { storyCores, storyMissions } from "./chapters";
import { correctFinale } from "./finale";

it("menggunakan 60 soal unik dari 12 subbab, tanpa urutan wajib antarkerajaan", () => {
  const ids = storyMissions.flatMap(({ questions }) => questions.map(({ id }) => id));
  expect(storyMissions).toHaveLength(12);
  expect(new Set(ids).size).toBe(60);
  expect(storyCores(new Set(ids.slice(30)))).toEqual([false, false, true]);
  expect(storyCores(new Set(ids))).toEqual([true, true, true]);
});

it("memeriksa hasil hitung dan alasan distribusi", () => {
  expect(correctFinale(0, [8])).toBe(true);
  expect(correctFinale(1, [20, 16])).toBe(false);
  expect(correctFinale(1, [16, 20])).toBe(true);
  expect(correctFinale(2, [10, 6, 4, 0])).toBe(false);
  expect(correctFinale(2, [10, 6, 4, 1])).toBe(true);
  expect(correctFinale(3, [])).toBe(false);
});
