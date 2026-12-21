/**
 * Fitur yang belum dibangun dimatikan di sini, sehingga tidak ada tombol atau menu mati.
 * Aktifkan flag hanya bersamaan dengan rute dan halaman yang sudah berfungsi.
 */
export interface Flags {
  hub: boolean;
  systemStatus: boolean;
  installPrompt: boolean;
  questJournal: boolean;
  achievements: boolean;
  leaderboard: boolean;
  creatorShop: boolean;
}

export type FeatureFlag = keyof Flags;

export const FEATURE_FLAGS: Flags = {
  hub: true,
  systemStatus: true,
  installPrompt: true,
  questJournal: false, // Fase 7
  achievements: false, // Fase 9
  leaderboard: false, // Fase 9
  creatorShop: false, // Fase 13
};

export const isEnabled = (flag: FeatureFlag, flags: Flags = FEATURE_FLAGS): boolean => flags[flag];
