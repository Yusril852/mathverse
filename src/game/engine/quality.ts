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
