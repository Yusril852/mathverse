import type { QualityLevel } from "@/config/quality";
import { PRESENCE, SnapshotBuffer, type PresenceState } from "./presence";

export const REMOTE = {
  /** Batas pemain lain yang digambar bersamaan (yang terdekat). */
  maxVisible: { low: 8, medium: 15, high: 20 } satisfies Record<QualityLevel, number>,
  /** Batas label nama yang tampil bersamaan, hanya untuk pemain dalam labelDistance. */
  maxLabels: { low: 3, medium: 6, high: 6 } satisfies Record<QualityLevel, number>,
  labelDistance: 14,
  /** Pemain yang sedang terlihat diberi bonus jarak agar tidak berkedip saat peringkat jarak bertukar. */
  stickiness: 0.8,
} as const;

export interface RemoteView {
  uid: string;
  state: PresenceState;
  dist: number;
}

interface Entry {
  buffer: SnapshotBuffer;
  lastRecvMs: number;
  lastT: number;
}

/**
 * Daftar pemain lain. Snapshot distempel ulang dengan waktu terima lokal sehingga selisih jam antarperangkat
 * tidak memengaruhi interpolasi (penundaan PRESENCE.interpDelayMs meredam jitter jaringan).
 */
export class RemoteRoster {
  private readonly entries = new Map<string, Entry>();
  private shown = new Set<string>();

  get size(): number {
    return this.entries.size;
  }

  has(uid: string): boolean {
    return this.entries.has(uid);
  }

  upsert(uid: string, state: PresenceState, recvMs: number): void {
    let e = this.entries.get(uid);
    if (!e) {
      e = { buffer: new SnapshotBuffer(), lastRecvMs: recvMs, lastT: Number.NEGATIVE_INFINITY };
      this.entries.set(uid, e);
    }
    const t = Math.max(recvMs, e.lastT + 1);
    e.lastT = t;
    e.lastRecvMs = recvMs;
    e.buffer.push({ ...state, t });
  }

  remove(uid: string): void {
    this.entries.delete(uid);
    this.shown.delete(uid);
  }

  clear(): void {
    this.entries.clear();
    this.shown.clear();
  }

  /** Membuang pemain yang lama tidak memperbarui node (hantu). Mengembalikan uid yang dibuang. */
  prune(nowMs: number): string[] {
    const gone: string[] = [];
    for (const [uid, e] of this.entries) {
      if (nowMs - e.lastRecvMs > PRESENCE.staleMs) gone.push(uid);
    }
    gone.forEach((uid) => this.remove(uid));
    return gone;
  }

  /** Pemain terdekat (maks `max`) beserta posisi hasil interpolasi pada waktu `nowMs`. */
  visible(px: number, pz: number, nowMs: number, max: number): RemoteView[] {
    const cands: (RemoteView & { score: number })[] = [];
    for (const [uid, e] of this.entries) {
      const state = e.buffer.sample(nowMs);
      if (!state) continue;
      const dist = Math.hypot(state.x - px, state.z - pz);
      cands.push({ uid, state, dist, score: dist * (this.shown.has(uid) ? REMOTE.stickiness : 1) });
    }
    cands.sort((a, b) => a.score - b.score);
    const top = cands.slice(0, Math.max(0, max));
    this.shown = new Set(top.map((c) => c.uid));
    return top.map(({ uid, state, dist }) => ({ uid, state, dist }));
  }
}
