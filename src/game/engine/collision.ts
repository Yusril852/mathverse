import { clamp } from "./mathUtils";

/** Collider berdiri di tanah (alas y=0), tinggi `top`. Pemain boleh melompati atau berdiri di atasnya. */
export type Collider =
  | { kind: "circle"; x: number; z: number; r: number; top: number }
  | { kind: "box"; minX: number; maxX: number; minZ: number; maxZ: number; top: number };

/** Telapak kaki pemain: y = tinggi kaki, r = radius badan. */
export interface Footprint {
  x: number;
  y: number;
  z: number;
  r: number;
}

/** Tinggi tanjakan yang diabaikan (naik otomatis). */
export const STEP_UP = 0.05;

interface Overlap {
  nx: number;
  nz: number;
  depth: number;
}

function overlap(f: Footprint, c: Collider): Overlap | null {
  if (c.kind === "circle") {
    const dx = f.x - c.x;
    const dz = f.z - c.z;
    const d = Math.hypot(dx, dz);
    const min = f.r + c.r;
    if (d >= min) return null;
    if (d < 1e-6) return { nx: 1, nz: 0, depth: min };
    return { nx: dx / d, nz: dz / d, depth: min - d };
  }
  const cx = clamp(f.x, c.minX, c.maxX);
  const cz = clamp(f.z, c.minZ, c.maxZ);
  const dx = f.x - cx;
  const dz = f.z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= f.r) return null;
  if (d > 1e-6) return { nx: dx / d, nz: dz / d, depth: f.r - d };
  // Pusat berada di dalam kotak: dorong keluar lewat sisi terdekat.
  const left = f.x - c.minX;
  const right = c.maxX - f.x;
  const back = f.z - c.minZ;
  const front = c.maxZ - f.z;
  const m = Math.min(left, right, back, front);
  if (m === left) return { nx: -1, nz: 0, depth: left + f.r };
  if (m === right) return { nx: 1, nz: 0, depth: right + f.r };
  if (m === back) return { nx: 0, nz: -1, depth: back + f.r };
  return { nx: 0, nz: 1, depth: front + f.r };
}

/** Permukaan tertinggi di bawah kaki yang boleh dipijak (top <= y + STEP_UP). 0 = tanah. */
export function supportHeight(f: Footprint, colliders: readonly Collider[]): number {
  let h = 0;
  for (const c of colliders) {
    if (c.top <= f.y + STEP_UP && c.top > h && overlap(f, c)) h = c.top;
  }
  return h;
}

/** Dorong footprint keluar dari collider yang lebih tinggi dari kaki (dinding). Mengubah x dan z. */
export function pushOut(f: Footprint, colliders: readonly Collider[], passes = 3): void {
  for (let p = 0; p < passes; p++) {
    let moved = false;
    for (const c of colliders) {
      if (c.top <= f.y + STEP_UP) continue;
      const o = overlap(f, c);
      if (!o) continue;
      f.x += o.nx * o.depth;
      f.z += o.nz * o.depth;
      moved = true;
    }
    if (!moved) return;
  }
}
