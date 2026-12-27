// East and south from the NW corner. Scene coordinates subtract 90.
export type XY = readonly [number, number];
export const gate: XY = [90, 168];
export const sites: XY[] = [
  [22, 120],
  [88, 18],
  [157, 120],
];
const [v, s, d] = sites as [XY, XY, XY];
export const roads: XY[][] = [
  [gate, [90, 148], [53, 148], [53, 166], [14, 166], [14, 145], [22, 145], v],
  [
    v,
    [12, 120],
    [12, 100],
    [54, 100],
    [54, 76],
    [12, 76],
    [12, 26],
    [37, 26],
    [37, 48],
    [66, 48],
    [66, 18],
    s,
  ],
  [
    s,
    [113, 18],
    [113, 54],
    [142, 54],
    [142, 18],
    [167, 18],
    [167, 81],
    [126, 81],
    [126, 101],
    [169, 101],
    [169, 120],
    d,
  ],
  [d, [157, 146], [169, 146], [169, 166], [128, 166], [128, 147], [103, 147], [103, 168], gate],
  [v, [70, 120], [70, 71], [90, 71], [90, 95]],
  [s, [88, 36], [100, 36], [100, 66], [116, 66], [116, 72]],
  [d, [110, 120], [110, 81], [103, 81], [103, 104]],
];
export const stops = [gate, ...sites];
export const distance = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function heightAt(x: number, z: number) {
  const t = (a: number) => Math.min(1, Math.max(0, a));
  const terrace = 2 + 2 * t((x - 62) / 60);
  return terrace * t((148 - z) / 18) + (8 - terrace) * t((103 - z) / 55);
}
export const plazas: XY[] = [
  gate,
  ...sites,
  [53, 158],
  [14, 76],
  [37, 40],
  [142, 30],
  [146, 101],
  [90, 91],
  [157, 156],
  [70, 90],
];
// Minimap and direction cue use the same cyclic road as the traversable surface.
const edges = roads.flatMap((r, i) => r.slice(1).map((b, j) => ({ a: r[j]!, b, i })));
export function directions(pos: XY, target: XY, network = edges) {
  const dist = new Map<XY, number>([[target, 0]]);
  const cost = (p: XY) => dist.get(p) ?? Infinity;
  for (let i = 0; i < network.length; i++) {
    let changed = false;
    for (const { a, b } of network) {
      const len = distance(a, b);
      if (cost(a) > cost(b) + len) {
        dist.set(a, cost(b) + len);
        changed = true;
      }
      if (cost(b) > cost(a) + len) {
        dist.set(b, cost(a) + len);
        changed = true;
      }
    }
    if (!changed) break;
  }
  let best = Infinity,
    next = target,
    near = Infinity;
  for (const { a, b } of network) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const ratio = Math.max(
      0,
      Math.min(1, ((pos[0] - a[0]) * dx + (pos[1] - a[1]) * dz) / (dx * dx + dz * dz)),
    );
    const projection: XY = [a[0] + dx * ratio, a[1] + dz * ratio];
    const offset = distance(pos, projection);
    if (offset > near + 0.01) continue;
    if (offset < near - 0.01) {
      near = offset;
      best = Infinity;
    }
    for (const p of [a, b]) {
      const total = cost(p) + distance(pos, p);
      if (total < best) {
        best = total;
        next = p;
      }
    }
  }
  if (distance(pos, next) < 2 && next !== target) {
    for (const { a, b } of network) {
      const n = a === next ? b : b === next ? a : null;
      if (n && Math.abs(cost(n) + distance(n, next) - cost(next)) < 0.0001) {
        next = n;
        break;
      }
    }
  }
  return { next, remaining: Math.round(best) };
}
export const notes = [
  ["Pasar gir", "Bimo · Peti bertanda x menuju pabrik. Ikuti jalur kuning ke barat."],
  ["Gang pekerja", "Nia · Kami pulang saat lampu cerobong berganti hijau. Vara menunggu di utara."],
  ["Peti x", "Segel dibuka. Tiga peti membawa suku sejenis."],
  ["Wesel", "Jalur gerobak kosong dialihkan ke sisi gudang."],
  ["Gudang", "Oto · Cari cap baut di belakang rak. Di timur ada derek."],
  ["Derek", "Kait dikunci. Jalur menuju laboratorium aman."],
  ["Pipa uap", "Tekanan stabil. Lampu katup kini hijau."],
  ["Robot las", "Piko · Ikuti jalur di bawah menara las menuju pintu air."],
  ["Pintu air", "Sensor aktif. Periksa garis pasang di tiang kanal."],
  ["Rel tinggi", "Pos pengamatan aktif. Lihat timbangan di sisi selatan."],
  ["Inspeksi", "Panel dibuka. Dua baut cadangan ditemukan."],
  ["Bengkel", "Sari · Kembali lewat perumahan atau gunakan peta untuk berpindah."],
  ["Suku cadang", "Rak terbuka. Roda gigi ini cocok untuk inti kota."],
  ["Reaktor tersembunyi", "Inspeksi selesai. Tiga jalur daya terkait tiga misi kerajaan."],
  ["Katup kaca", "Aliran samping menyala. Tabung ini terhubung ke lab Sigma."],
  ["Pompa kanal", "Lampu pompa aktif. Lorong servis berakhir di sini."],
] as const;
export const discoveries = roads.flatMap((r, i) => {
  const n = [2, 4, 4, 2, 2, 1, 1][i]!;
  const len = r.slice(1).reduce((l, p, j) => l + distance(r[j]!, p), 0);
  return Array.from({ length: n }, (_, j) => {
    let left = (len * (j + 1)) / (i < 4 ? n + 1 : n);
    for (let m = 1; m < r.length; m++) {
      const a = r[m - 1]!,
        b = r[m]!,
        d = distance(a, b);
      if (left <= d + 0.001) {
        const dx = (b[0] - a[0]) / d,
          dz = (b[1] - a[1]) / d;
        return [a[0] + dx * left + dz * 2.6, a[1] + dz * left - dx * 2.6] as XY;
      }
      left -= d;
    }
    return r.at(-1)!;
  });
});
