import { useAuth } from "@/app/authContext";
import type { QualityLevel } from "@/config/quality";

export const categories = ["Kontrol", "Tampilan", "Performa", "Quest", "Lainnya"] as const;
export type Category = (typeof categories)[number];
export type WorldPosition = { x: number; y: number; z: number };

export interface QaSnapshot {
  world: string;
  area: string;
  mode: "2D" | "3D";
  coordinates: WorldPosition | null;
  fps: number | null;
  quality: QualityLevel | null;
  build: string;
  quest: string | null;
}

export interface BugReport {
  id: string;
  timestamp: string;
  status: "Open" | "Resolved";
  category: Category;
  description: string;
  expected: string;
  location: QaSnapshot;
  screenshot?: string;
}

const testers = new Set(
  (import.meta.env.VITE_QA_TESTER_UIDS ?? "")
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean),
);
export const qaBuild = import.meta.env.VITE_BUILD_VERSION ?? __MATHVERSE_BUILD__;

export function useQaTester() {
  const { user } = useAuth();
  return Boolean(user && testers.has(user.uid));
}

export function closestArea(
  position: WorldPosition,
  areas: readonly { x: number; z: number; name: string; r: number }[],
  fallback: string,
) {
  let closest = fallback;
  let best = Infinity;
  for (const area of areas) {
    const distance = Math.hypot(position.x - area.x, position.z - area.z);
    if (distance <= area.r && distance < best) {
      closest = area.name;
      best = distance;
    }
  }
  return closest;
}

// Tolak data yang jelas sensitif. Form juga meminta penguji meninjau nama dalam teks bebas.
export function containsSensitiveText(text: string) {
  return /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]?){8,}|\bBearer\s+\S+|\beyJ[\w-]+\.[\w-]+\.[\w-]+|\b(?:token|password|kata sandi|nama siswa)\s*[:=]/i.test(
    text,
  );
}

const reportsKey = "mathverse.qa.reports.v1";
export const enabledKey = "mathverse.qa.enabled";

export function readReports(): BugReport[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(reportsKey) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function writeReports(reports: BugReport[]) {
  localStorage.setItem(reportsKey, JSON.stringify(reports));
}
