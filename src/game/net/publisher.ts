import type { AnimState } from "@/game/avatar/animation";
import { PRESENCE, quantize, shouldSend, type PresenceState } from "./presence";

export interface PresenceSource {
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimState;
}

/** Putar sudut ke rentang -π..π agar sesuai batas di database.rules.json. */
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Memutuskan kapan posisi sendiri dikirim. Murni (tanpa jaringan): kembalian tick() adalah state yang
 * dibulatkan untuk dikirim, atau null bila tidak perlu kirim.
 */
export class PresencePublisher {
  private prev: PresenceState | null = null;
  private lastSentMs = Number.NEGATIVE_INFINITY;

  tick(src: PresenceSource, nowMs: number): PresenceState | null {
    const next: PresenceState = {
      x: src.x,
      y: src.y,
      z: src.z,
      rotY: wrapAngle(src.rotY),
      anim: src.anim,
      t: Math.round(nowMs),
    };
    const heartbeat = nowMs - this.lastSentMs >= PRESENCE.heartbeatMs;
    if (!heartbeat && !shouldSend(this.prev, next, nowMs, this.lastSentMs)) return null;
    this.prev = next;
    this.lastSentMs = nowMs;
    return quantize(next);
  }

  /** Setelah koneksi putus atau tab kembali aktif, kirim ulang state berikutnya tanpa menunggu perubahan. */
  reset(): void {
    this.prev = null;
    this.lastSentMs = Number.NEGATIVE_INFINITY;
  }
}
