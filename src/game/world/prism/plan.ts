import { distance, type XY } from "../forge/plan";
export const gate: XY = [90, 168],
  hub: XY = [88, 94],
  arka: XY = [22, 114],
  skala: XY = [95, 16],
  tria: XY = [158, 116];
export const stops = [gate, arka, skala, tria];
export const roads: XY[][] = [
  [gate, [73, 154], [87, 136], [74, 114], hub],
  [hub, [62, 89], [50, 108], [58, 133], [38, 145], [19, 139], arka],
  [hub, [78, 69], [100, 57], [117, 74], [135, 53], [121, 28], skala],
  [hub, [114, 98], [122, 123], [112, 145], [136, 156], [158, 141], tria],
  [
    arka,
    [7, 114],
    [11, 86],
    [34, 64],
    [20, 36],
    [47, 15],
    [65, 40],
    [46, 56],
    [62, 72],
    [83, 41],
    skala,
  ],
  [
    skala,
    [123, 8],
    [155, 13],
    [168, 36],
    [146, 45],
    [155, 65],
    [170, 78],
    [141, 90],
    [134, 112],
    [146, 125],
    tria,
  ],
  [arka, [10, 150], [25, 168], [53, 167], [67, 150], [46, 154], [27, 155]],
];
const levels = [
  [0, 2, 3, 5, 6],
  [6, 5, 2, 4, 7, 5, 4],
  [6, 9, 12, 14, 17, 20, 22],
  [6, 8, 11, 9, 10, 11, 12],
  [4, 4, 7, 10, 11, 15, 17, 15, 14, 18, 22],
  [22, 20, 19, 17, 16, 13, 16, 15, 14, 12, 12],
  [4, 4, 4, 6, 7, 6, 6],
];
export const heights = new Map<XY, number>();
roads.forEach((r, i) => r.forEach((p, j) => heights.set(p, levels[i]![j]!)));
export const radius = (p: XY) => (stops.includes(p) ? (p === gate ? 9 : 10) : p === hub ? 8 : 4.6);
function makeSpan(a: XY, b: XY, i: number, j: number) {
  const length = distance(a, b);
  const ux = (b[0] - a[0]) / length,
    uz = (b[1] - a[1]) / length;
  const begin = radius(a) - 1,
    end = length - radius(b) + 1;
  const y = heights.get(a)!,
    rise = heights.get(b)! - y;
  return { a, b, ux, uz, length, begin, end, y, rise, trail: i, jump: i === 6 && j === 1 };
}
export const spans = roads.flatMap((route, i) =>
  route.slice(1).map((b, j) => makeSpan(route[j]!, b, i, j)),
);
export const shortcut = makeSpan(arka, roads[1]![2]!, 1, 0);
const unlocked = [...spans, shortcut];
export const events = [
  [0, 2, "Taman kristal", "Lumi · Ikuti prisma ke simpang. Cabang barat menuju Arka."],
  [1, 2, "Air terjun", "Putar prisma air untuk melihat pantulan segitiga."],
  [1, 4, "Serambi", "Penjaga · Dua sisi atap ini sama panjang. Cari pasangannya di kuil."],
  [2, 2, "Lembah", "Pandang dua obelisk dari sini. Tingginya berbeda, proporsinya sama."],
  [2, 4, "Tangga awan", "Nara · Ikuti lampu ke puncak. Tak perlu melompat."],
  [3, 2, "Jendela prisma", "Putar bingkai untuk mengamati simetri lipat."],
  [3, 4, "Pasar atap", "Lio · Temukan tiga atap berbentuk segitiga di kota Tria."],
  [4, 3, "Reruntuhan", "Garis cahaya menyambungkan puncak pilar yang patah."],
  [4, 5, "Kebun kaca", "Mira · Bayangan kristal memendek saat cahaya naik."],
  [4, 8, "Monumen", "Amati siluet piramida dari sisi lain."],
  [5, 3, "Balkon timur", "Bingkai panorama menyorot pulau-pulau di kejauhan."],
  [5, 6, "Lengkung", "Penjaga · Bandingkan dua lengkung sebelum turun ke kota."],
  [5, 8, "Menara angin", "Lihat diagonal yang membagi bingkai menjadi dua segitiga."],
  [6, 2, "Batu loncat", "Pijakan terakhir telah dicatat. Jalur ini tidak memberikan XP."],
  [6, 4, "Puncak sunyi", "Ikuti penanda ungu ke mulut gua."],
  [6, 6, "Gua Gema", "Kristal gua menyala. Kamu menemukan ruang gema tersembunyi."],
] as const;
export const discoveries = events.map(([i, j]) => roads[i]![j]!);
export function support(p: XY, open = false) {
  for (const [node, y] of heights) {
    if (distance(p, node) <= radius(node))
      return { y, safe: distance(p, node) < radius(node) - 0.65 };
  }
  for (const { a, ux, uz, begin, end, y, rise, jump } of open ? unlocked : spans) {
    const dx = p[0] - a[0],
      dz = p[1] - a[1],
      along = dx * ux + dz * uz,
      side = Math.abs(dz * ux - dx * uz);
    if (along < begin || along > end || side > 2.48) continue;
    if (jump) {
      const step = (end - begin) / 4;
      if (side > 1.56 || Math.abs(along - begin - Math.round((along - begin) / step) * step) > 1.58)
        continue;
    }
    return { y: y + (rise * (along - begin)) / (end - begin), safe: jump || side < 1.8 };
  }
  return null;
}
