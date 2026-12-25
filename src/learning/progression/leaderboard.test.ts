import { it, expect } from "vitest";
import { publicEntry, rankEntries } from "./leaderboard";
const name = "Aljabar-7K4M2";
it("menerbitkan tepat tiga kolom dan menyaring isi avatar", () => {
  expect(
    publicEntry(name, { skin: "data:abc", shirt: "#123456", preset: "nama", email: "rahasia" }, 5),
  ).toEqual({
    publicUsername: name,
    avatar: { skin: "#f1c27d", shirt: "#123456", preset: "explorer" },
    xp: 5,
  });
});
it("menolak nama bebas dan XP tidak sah", () => {
  for (const n of ["Nama Lengkap", "abc@gmail.com", "Nama-ABCDE", null])
    expect(publicEntry(n, {}, 5)).toBeNull();
  for (const xp of [0, -1, 1.2, Infinity, "5", null]) expect(publicEntry(name, {}, xp)).toBeNull();
});
it("skor seri berbagi peringkat, maksimal sepuluh pemain", () => {
  const rows = rankEntries(
    [5, 10, 20, 20, 5, 5, 5, 5, 5, 5, 5].map((x) => publicEntry(name, null, x)!),
  );
  expect(rows.map((r) => r.rank)).toEqual([1, 1, 3, 4, 4, 4, 4, 4, 4, 4]);
});
