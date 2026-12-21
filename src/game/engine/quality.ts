export type QualityLevel = "low" | "medium" | "high";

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

/** Pilihan grafis dari parameter URL (?q=low|medium|high) untuk uji performa di HP. Default medium. */
export function parseQuality(v: string | null | undefined): QualityLevel {
  return v === "low" || v === "medium" || v === "high" ? v : "medium";
}
