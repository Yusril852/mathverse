import { emulatorOffset, databaseURL, emulatorsEnabled, isPresenceConfigured } from "@/config/env";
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
const configured = new WeakSet<object>();

export async function connectPresence(
  uid: string,
  signal?: AbortSignal,
): Promise<PresenceSink | null> {
  if (!isPresenceConfigured) return null;
  const fb = getFirebase();
  if (!fb) return null;
  try {
    const rtdb = await import("firebase/database");
    if (signal?.aborted) return null;
    const db = rtdb.getDatabase(fb.app, emulatorsEnabled && !databaseURL ? undefined : databaseURL);
    if (emulatorsEnabled && !configured.has(db)) {
      rtdb.connectDatabaseEmulator(db, "127.0.0.1", 9100 + emulatorOffset);
      configured.add(db);
    }
    const node = rtdb.ref(db, presencePath(uid));
    let disposed = false;
    let reconnect: (() => void) | null = null;
    let connected = false;

    // Pasang ulang onDisconnect tiap koneksi pulih agar node hilang bila tab ditutup mendadak.
    const stopWatching = rtdb.onValue(rtdb.ref(db, ".info/connected"), (snap) => {
      connected = snap.val() === true;
      if (connected && !disposed) {
        void rtdb
          .onDisconnect(node)
          .remove()
          .catch(() => undefined);
        reconnect?.();
      }
    });

    return {
      send: (state) => {
        if (connected && !disposed) void rtdb.set(node, state).catch(() => undefined);
      },
      leave: () => {
        if (connected && !disposed) void rtdb.remove(node).catch(() => undefined);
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
        if (disposed) return;
        disposed = true;
        stopWatching();
        // Keep the disconnect guard until removal is acknowledged, including a tab close.
        if (connected) void rtdb.remove(node).catch(() => undefined);
      },
    };
  } catch (e) {
    console.error("Kehadiran multiplayer tidak tersedia:", e);
    return null;
  }
}
