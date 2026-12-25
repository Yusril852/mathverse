import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createProgress } from "@/game/quests/engine";
import { mergeProgress } from "@/game/quests/merge";
import { sanitizeProgress } from "@/game/quests/sanitize";
import type { PlayerProgress } from "@/game/quests/types";
import type { ProgressStore } from "./progressStore";
import { createQuestSession, RETRY_MIN_MS, SAVE_DEBOUNCE_MS } from "./questSession";

const Q1 = "hub-selamat-datang";

function fakeStore(initial: PlayerProgress = createProgress()) {
  const store = {
    data: initial,
    load: vi.fn(async () => store.data),
    save: vi.fn(async (local: PlayerProgress) => {
      store.data = mergeProgress(store.data, local, true);
      return store.data;
    }),
  };
  return store satisfies ProgressStore;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("penyimpanan progres", () => {
  it("menulis sekali setelah debounce, dengan checkpoint posisi saat progres", async () => {
    const store = fakeStore();
    const s = createQuestSession(store);
    await s.load();
    let x = 1;
    s.setLocator(() => ({ x, z: 2 }));
    s.accept(Q1);
    x = 3;
    s.emit({ type: "talk", target: "pak-yusril" });
    x = 20;
    s.emit({ type: "talk", target: "tidak-ada" });
    expect(s.status()).toBe("pending");
    expect(store.save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(store.save).toHaveBeenCalledTimes(1);
    expect(store.save).toHaveBeenCalledWith(expect.anything(), [
      { type: "accept", target: Q1 },
      { type: "talk", target: "pak-yusril" },
    ]);
    expect(store.data.checkpoint).toMatchObject({ x: 3, z: 2 });
    expect(s.status()).toBe("saved");
  });

  it("tidak menulis bila tidak ada progres", async () => {
    const store = fakeStore();
    const s = createQuestSession(store);
    await s.load();
    await s.flush();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("gagal simpan memberi status dan dicoba lagi", async () => {
    const store = fakeStore();
    store.save.mockRejectedValueOnce(new Error("offline"));
    const s = createQuestSession(store);
    s.accept(Q1);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(s.status()).toBe("save-failed");
    await vi.advanceTimersByTimeAsync(RETRY_MIN_MS);
    expect(s.status()).toBe("saved");
    expect(store.data.active[Q1]).toBeDefined();
  });

  it("gagal muat tidak menimpa progres server", async () => {
    const server = sanitizeProgress({ completed: { [Q1]: 5 } });
    const store = fakeStore(server);
    store.load.mockRejectedValueOnce(new Error("offline"));
    const s = createQuestSession(store);
    await s.load();
    expect(s.status()).toBe("load-failed");
    s.accept(Q1);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(store.data.completed).toEqual({ [Q1]: 5 });
    expect(s.get().completed).toEqual({ [Q1]: 5 });
    expect(s.get().active).toEqual({});
  });

  it("perubahan saat sedang menyimpan ikut tersimpan", async () => {
    const store = fakeStore();
    const s = createQuestSession(store);
    s.accept(Q1);
    const first = s.flush();
    s.emit({ type: "talk", target: "pak-yusril" });
    await first;
    expect(s.status()).toBe("pending");
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(store.data.active[Q1]?.objectives).toEqual({ "sapa-guru": 1 });
  });
});
