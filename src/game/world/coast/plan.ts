import { distance, type XY } from "../forge/plan";
export const gate: XY = [89, 167],
  hub: XY = [90, 88],
  riset: XY = [20, 132],
  bara: XY = [28, 23],
  pia: XY = [152, 22],
  dara: XY = [160, 131];
export const stops = [gate, riset, bara, pia, dara];
export const roads: XY[][] = [
  [gate, [101, 151], [79, 127], [90, 110], hub],
  [hub, [62, 95], [44, 79], [20, 91], [36, 111], riset],
  [hub, [68, 67], [42, 65], [14, 49], bara],
  [hub, [112, 60], [99, 37], [124, 15], pia],
  [hub, [118, 97], [137, 74], [163, 88], [144, 106], dara],
  [riset, [12, 153], [34, 167], [59, 155], [51, 128], [67, 110]],
  [bara, [52, 12], [74, 32], [55, 48], [77, 52]],
  [pia, [168, 42], [144, 58], [129, 39], [114, 45]],
  [dara, [168, 160], [138, 168], [111, 144], [125, 120], [104, 113]],
];
const levels = [
  [0, 0, 1, 1, 1],
  [1, 1, 3, 2, 1, 2],
  [1, 2, 4, 5, 7],
  [1, 1, 2, 3, 4],
  [1, 3, 6, 8, 11, 14],
  [2, 1, 1, 2, 3, 3],
  [7, 6, 5, 4, 3],
  [4, 3, 2, 1, 1],
  [14, 11, 7, 4, 2, 2],
];
export const heights = new Map<XY, number>();
roads.forEach((road, i) => road.forEach((p, j) => heights.set(p, levels[i]![j]!)));
export const radius = (p: XY) => (stops.includes(p) ? (p === gate ? 9 : 10) : p === hub ? 9 : 5.4);
export const spans = roads.flatMap((road, i) =>
  road.slice(1).map((b, j) => {
    const a = road[j]!,
      len = distance(a, b),
      ux = (b[0] - a[0]) / len,
      uz = (b[1] - a[1]) / len;
    const start = radius(a) - 1,
      end = len - radius(b) + 1,
      y = heights.get(a)!;
    return { a, b, i, ux, uz, start, end, y, rise: heights.get(b)! - y, width: i < 5 ? 3 : 2.2 };
  }),
);
export function surface(p: XY) {
  for (const [node, y] of heights) {
    const r = distance(p, node);
    if (r <= radius(node)) return { y, safe: r < radius(node) - 0.7 };
  }
  for (const { a, start, end, ux, uz, y, rise, width } of spans) {
    const dx = p[0] - a[0],
      dz = p[1] - a[1],
      s = dx * ux + dz * uz,
      d = Math.abs(dx * uz - dz * ux);
    if (s >= start && s <= end && d < width - 0.22)
      return { y: y + (rise * (s - start)) / (end - start), safe: d < width - 0.85 };
  }
  return null;
}
// Survei fiktif tentang tujuan wisata. Hanya kartu bernomor yang masuk ke diagram.
export const categories = ["Pantai", "Hutan", "Karang"];
export const notes: [number, number, string, string, number?][] = [
  [
    0,
    1,
    "Nelayan Bayu",
    "Bayu · Catat tujuan wisata 10 warga fiktif. Cari pelampung biru di pasar ikan.",
  ],
  [0, 2, "Pasar ikan", "Ayu memilih Pantai. Buka peta untuk melihat rekap.", 0],
  [
    0,
    4,
    "Dermaga pusat",
    "Lani · Barat ke Riset, barat laut ke Bara, timur laut ke Pia, tenggara ke Dara.",
  ],
  [1, 2, "Survei desa", "Beni memilih Karang. Satu orang hanya boleh dihitung sekali.", 2],
  [1, 4, "Desa nelayan", "Mira · Survei satu klub selam saja bisa membuat hasil berat sebelah."],
  [2, 1, "Jejak hutan", "Cici memilih Hutan. Ini data kategori.", 1],
  [2, 3, "Kebun bakau", "Dito memilih Hutan. Bandingkan batang di buku ekspedisi.", 1],
  [3, 1, "Teleskop karang", "Eka memilih Karang. Satu suara dari sepuluh setara dengan 36°.", 2],
  [3, 3, "Galeri pasang", "Pandu · Persentase seluruh sektor harus berjumlah 100%."],
  [4, 2, "Balai cuaca", "Fani memilih Pantai. Bandingkan dengan catatan pasar.", 0],
  [
    4,
    4,
    "Antena bukit",
    "Nuri · Catat tinggi pasang tiap hari. Gunakan diagram garis untuk membaca trennya.",
  ],
  [5, 2, "Perahu survei", "Gita memilih Karang. Catat sebagai satu suara.", 2],
  [
    5,
    5,
    "Arsip pesisir",
    "Arsip · Sampel berisi 10 warga dari empat distrik, bukan seluruh penduduk.",
  ],
  [6, 2, "Kebun tropis", "Hana memilih Hutan. Hitung kembali suara untuk kategori ini.", 1],
  [6, 4, "Stasiun benih", "Bimo · Label pohon adalah kategori. Tinggi pohon berupa angka."],
  [7, 2, "Terumbu dangkal", "Iwan memilih Karang. Berapa bagiannya dari sepuluh suara?", 2],
  [
    7,
    4,
    "Kaca bawah laut",
    "Rani · Warna karang adalah kategori. Jumlah koloni adalah data numerik.",
  ],
  [8, 2, "Mercusuar", "Jaya memilih Karang. Periksa rekap sebelum menarik kesimpulan.", 2],
  [
    8,
    5,
    "Radar teluk",
    "Radar · Untuk memilih tujuan terpopuler, bandingkan jumlah suara setiap kategori.",
  ],
];
export const discoveries = notes.map(([r, n]) => roads[r]![n]!);
export function tally(found: Set<string>) {
  const counts = [0, 0, 0];
  notes.forEach(([, , , , category], i) => {
    if (category !== undefined && found.has("coast-" + i)) counts[category] = counts[category]! + 1;
  });
  return counts;
}
