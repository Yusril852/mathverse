/** Area di Hub untuk tujuan `visit`. Lingkaran pada bidang tanah (x, z). */
export interface AreaDef {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
}

export const AREAS: readonly AreaDef[] = [
  { id: "plaza-utama", name: "Plaza Utama", x: 0, z: 0, r: 6.5 },
  { id: "plaza-komunitas", name: "Plaza Komunitas", x: 0, z: 20, r: 6 },
  { id: "depan-aula-prestasi", name: "Depan Aula Prestasi", x: -18, z: 7.5, r: 4.5 },
  { id: "depan-toko-item", name: "Depan Toko Item", x: 18, z: 7.5, r: 4.5 },
];

/** Id area yang mencakup titik (x, z). */
export function areasAt(x: number, z: number): string[] {
  return AREAS.filter((a) => Math.hypot(x - a.x, z - a.z) <= a.r).map((a) => a.id);
}
