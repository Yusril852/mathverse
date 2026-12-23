import { angleDiff, lerp } from "@/game/engine/mathUtils";
import type { AnimState } from "@/game/avatar/animation";

/**
 * Kontrak kehadiran multiplayer (RTDB, jalur `presence/{worldId}/{uid}`). Fase 4 menyiapkan
 * tipe, throttling, dan interpolasi; Fase 6 Langkah 2 menyambungkan pengiriman posisi sendiri
 * (`PresencePublisher`, `services/presence.ts`). Menampilkan pemain lain menyusul di Langkah 3.
 * Tidak berisi data pribadi: nama tampil diambil dari publicProfiles/{uid}.
 */
export interface PresenceState {
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimState;
  /** Waktu klien (ms) saat state dibuat. */
  t: number;
}

/** Jalur RTDB satu-satunya dunia saat ini. Aturan database.rules.json hanya menerima nilai ini. */
export const WORLD_ID = "hub";

export const PRESENCE = {
  // 200 ms (5 Hz) menjaga unduhan RTDB Spark (10 GB/bulan) aman untuk satu kelas yang bergerak bersamaan.
  sendIntervalMs: 200,
  minMove: 0.05,
  minRot: 0.05,
  interpDelayMs: 250,
  maxBuffer: 20,
  /** Pemain diam tetap mengirim detak tiap 30 dtk agar penerima bisa membuang node hantu (tab mati mendadak). */
  heartbeatMs: 30_000,
  /** Penerima membuang pemain yang tidak memperbarui node selama ini (tiga detak terlewat). */
  staleMs: 90_000,
} as const;

const q = (v: number) => Math.round(v * 100) / 100;
/** Dibulatkan 2 desimal agar muatan RTDB kecil. */
export const quantize = (s: PresenceState): PresenceState => ({
  ...s,
  x: q(s.x),
  y: q(s.y),
  z: q(s.z),
  rotY: q(s.rotY),
});

/** Kirim hanya bila sudah lewat interval DAN ada perubahan berarti (hemat kuota Spark). */
export const ANIM_STATES: readonly AnimState[] = [
  "idle",
  "walk",
  "run",
  "jump",
  "interact",
  "victory",
];

/** Memvalidasi data mentah dari RTDB. Mengembalikan null bila bentuknya tidak sesuai kontrak. */
export function parsePresence(raw: unknown): PresenceState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const nums = [r.x, r.y, r.z, r.rotY, r.t];
  if (!nums.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
  if (!ANIM_STATES.includes(r.anim as AnimState)) return null;
  return {
    x: r.x as number,
    y: r.y as number,
    z: r.z as number,
    rotY: r.rotY as number,
    anim: r.anim as AnimState,
    t: r.t as number,
  };
}

export function shouldSend(
  prev: PresenceState | null,
  next: PresenceState,
  nowMs: number,
  lastSentMs: number,
): boolean {
  if (nowMs - lastSentMs < PRESENCE.sendIntervalMs) return false;
  if (!prev) return true;
  return (
    Math.hypot(next.x - prev.x, next.y - prev.y, next.z - prev.z) >= PRESENCE.minMove ||
    Math.abs(angleDiff(prev.rotY, next.rotY)) >= PRESENCE.minRot ||
    next.anim !== prev.anim
  );
}

/** Penyangga snapshot pemain lain; render dimundurkan interpDelayMs agar gerak halus walau paket tidak rata. */
export class SnapshotBuffer {
  private readonly snaps: PresenceState[] = [];

  push(s: PresenceState): void {
    const last = this.snaps[this.snaps.length - 1];
    if (last && s.t <= last.t) return;
    this.snaps.push(s);
    if (this.snaps.length > PRESENCE.maxBuffer) this.snaps.shift();
  }

  get size(): number {
    return this.snaps.length;
  }

  sample(renderTimeMs: number): PresenceState | null {
    const t = renderTimeMs - PRESENCE.interpDelayMs;
    const first = this.snaps[0];
    if (!first) return null;
    if (t <= first.t) return first;
    for (let i = 1; i < this.snaps.length; i++) {
      const b = this.snaps[i];
      const a = this.snaps[i - 1];
      if (!a || !b) continue;
      if (t <= b.t) {
        const k = (t - a.t) / (b.t - a.t);
        return {
          x: lerp(a.x, b.x, k),
          y: lerp(a.y, b.y, k),
          z: lerp(a.z, b.z, k),
          rotY: a.rotY + angleDiff(a.rotY, b.rotY) * k,
          anim: a.anim,
          t,
        };
      }
    }
    return this.snaps[this.snaps.length - 1] ?? null;
  }
}
