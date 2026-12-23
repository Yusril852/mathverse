import { databaseURL, emulatorsEnabled, isPresenceConfigured } from "@/config/env";
import { getFirebase } from "@/firebase/app";
import { parsePresence, WORLD_ID, type PresenceState } from "@/game/net/presence";

/** Penerima posisi sendiri. leave() menghapus node kehadiran; send() memperbaruinya. */
export interface PresenceSink {
  send: (state: PresenceState) => void;
  leave: () => void;
  /**
   * Mendengarkan pemain lain (satu listener untuk seluruh `presence/hub`, uid sendiri diabaikan).
   * Mengembalikan fungsi berhenti; berhenti mendengarkan juga berhenti mengunduh.
   */
  subscribe: (handlers: PresenceHandlers) => () => void;
  /** Dipanggil saat koneksi pulih; pengirim harus mengirim ulang state berikutnya. */
  onReconnect: (cb: () => void) => void;
  dispose: () => void;
}

export interface PresenceHandlers {
  onUpsert: (uid: string, state: PresenceState) => void;
  onRemove: (uid: string) => void;
}

export const presencePath = (uid: string, worldId = WORLD_ID) => `presence/${worldId}/${uid}`;

/**
 * Menyambungkan ke Realtime Database (dimuat lazy agar tidak membebani halaman lain). Mengembalikan
 * null bila RTDB belum dikonfigurasi atau gagal, sehingga Hub tetap berjalan tanpa pemain lain.
 * Hanya posisi, arah, animasi, dan waktu yang dikirim; tidak ada data pribadi.
 */
export async function connectPresence(uid: string): Promise<PresenceSink | null> {
  if (!isPresenceConfigured) return null;
  const fb = getFirebase();
  if (!fb) return null;
  try {
    const rtdb = await import("firebase/database");
    const db = rtdb.getDatabase(fb.app, emulatorsEnabled && !databaseURL ? undefined : databaseURL);
    if (emulatorsEnabled) {
      try {
        rtdb.connectDatabaseEmulator(db, "127.0.0.1", 9000);
      } catch {
        /* sudah tersambung ke emulator */
      }
    }
    const node = rtdb.ref(db, presencePath(uid));
    let disposed = false;
    let reconnect: (() => void) | null = null;
    let wasConnected = false;

    // Pasang ulang onDisconnect tiap koneksi pulih agar node hilang bila tab ditutup mendadak.
    const stopWatching = rtdb.onValue(rtdb.ref(db, ".info/connected"), (snap) => {
      const online = snap.val() === true;
      if (online) {
        void rtdb.onDisconnect(node).remove();
        if (wasConnected) reconnect?.();
      }
      wasConnected = wasConnected || online;
    });

    return {
      send: (state) => {
        if (!disposed) void rtdb.set(node, state).catch(() => undefined);
      },
      leave: () => {
        void rtdb.remove(node).catch(() => undefined);
      },
      subscribe: (h) => {
        const world = rtdb.ref(db, `presence/${WORLD_ID}`);
        const upsert = (snap: { key: string | null; val: () => unknown }) => {
          const state = parsePresence(snap.val());
          if (snap.key && snap.key !== uid && state) h.onUpsert(snap.key, state);
        };
        const stops = [
          rtdb.onChildAdded(world, upsert),
          rtdb.onChildChanged(world, upsert),
          rtdb.onChildRemoved(world, (snap) => {
            if (snap.key && snap.key !== uid) h.onRemove(snap.key);
          }),
        ];
        return () => stops.forEach((stop) => stop());
      },
      onReconnect: (cb) => {
        reconnect = cb;
      },
      dispose: () => {
        disposed = true;
        stopWatching();
        void rtdb
          .onDisconnect(node)
          .cancel()
          .catch(() => undefined);
        void rtdb.remove(node).catch(() => undefined);
      },
    };
  } catch (e) {
    console.error("Kehadiran multiplayer tidak tersedia:", e);
    return null;
  }
}
