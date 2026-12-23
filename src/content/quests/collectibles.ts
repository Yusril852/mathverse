/** Kristal Angka: collectible untuk misi "Kristal Angka". Berbeda dari kristal dekorasi Fase 4 di dunia. */
export const CRYSTAL_KIND = "kristal-angka";

export interface CollectibleDef {
  id: string;
  kind: string;
  x: number;
  z: number;
  /** Angka yang tertulis pada kristal. */
  value: number;
}

export const COLLECTIBLES: readonly CollectibleDef[] = [
  { id: "kristal-angka-1", kind: CRYSTAL_KIND, x: -13, z: 3, value: 1 },
  { id: "kristal-angka-2", kind: CRYSTAL_KIND, x: 13, z: -14, value: 2 },
  { id: "kristal-angka-3", kind: CRYSTAL_KIND, x: -14, z: -14, value: 3 },
  { id: "kristal-angka-4", kind: CRYSTAL_KIND, x: 14, z: 3, value: 4 },
  { id: "kristal-angka-5", kind: CRYSTAL_KIND, x: -9, z: 27, value: 5 },
];
