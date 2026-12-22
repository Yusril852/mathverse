/** Preset grafis dan preferensinya. Prioritas: ?q= di URL, lalu pilihan tersimpan, lalu default perangkat. */
export const QUALITY_LEVELS = ["low", "medium", "high"] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

export const QUALITY_LABELS: Record<QualityLevel, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

export const QUALITY_STORE_KEY = "mv.graphics";

export interface QualityPreset {
  pixelRatio: number;
  fogFar: number;
}

export function getQualityPreset(level: QualityLevel): QualityPreset {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  switch (level) {
    case "low":
      return { pixelRatio: 0.6, fogFar: 50 };
    case "medium":
      return { pixelRatio: 1, fogFar: 90 };
    case "high":
      return { pixelRatio: Math.min(dpr, 2), fogFar: 140 };
  }
}

export function parseQuality(v: string | null | undefined): QualityLevel | null {
  return QUALITY_LEVELS.find((q) => q === v) ?? null;
}

/** RAM ≤ 2 GB mulai dari Rendah. Browser tanpa informasi RAM memakai Sedang. */
export function defaultQuality(deviceMemory?: number): QualityLevel {
  return deviceMemory !== undefined && deviceMemory <= 2 ? "low" : "medium";
}

export function resolveQuality(
  url: string | null,
  stored: string | null,
  deviceMemory?: number,
): QualityLevel {
  return parseQuality(url) ?? parseQuality(stored) ?? defaultQuality(deviceMemory);
}

type Store = Pick<Storage, "getItem" | "setItem">;

// getStore berupa fungsi karena akses window.localStorage sendiri bisa melempar error.
export function readStoredQuality(getStore: () => Store): string | null {
  try {
    return getStore().getItem(QUALITY_STORE_KEY);
  } catch {
    return null;
  }
}

export function saveQuality(getStore: () => Store, level: QualityLevel): void {
  try {
    getStore().setItem(QUALITY_STORE_KEY, level);
  } catch {
    /* penyimpanan diblokir: pilihan hanya berlaku sesi ini */
  }
}
