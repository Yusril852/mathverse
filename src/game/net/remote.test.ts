import { describe, expect, it } from "vitest";
import { PRESENCE, type PresenceState } from "./presence";
import { REMOTE, RemoteRoster } from "./remote";

const st = (o: Partial<PresenceState> = {}): PresenceState => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
  anim: "idle",
  t: 0,
  ...o,
});

describe("RemoteRoster", () => {
  it("menginterpolasi dengan waktu terima lokal, tidak terpengaruh jam pengirim", () => {
    const r = new RemoteRoster();
    // `t` pengirim sengaja ngawur: selisih jam perangkat tidak boleh berpengaruh.
    r.upsert("a", st({ x: 0, t: 9_999_999 }), 1000);
    r.upsert("a", st({ x: 10, t: 5 }), 1200);
    const mid = r.visible(0, 0, 1100 + PRESENCE.interpDelayMs, 5)[0];
    expect(mid?.state.x).toBeCloseTo(5, 1);
  });

  it("memegang snapshot terakhir bila tidak ada pembaruan (pemain diam)", () => {
    const r = new RemoteRoster();
    r.upsert("a", st({ x: 3 }), 0);
    expect(r.visible(0, 0, 60_000, 5)[0]?.state.x).toBe(3);
  });

  it("dua pembaruan di milidetik yang sama tidak hilang", () => {
    const r = new RemoteRoster();
    r.upsert("a", st({ x: 0 }), 1000);
    r.upsert("a", st({ x: 8 }), 1000);
    expect(r.visible(0, 0, 5000, 5)[0]?.state.x).toBe(8);
  });

  it("memilih pemain terdekat sampai batas maksimum, terurut dari yang terdekat", () => {
    const r = new RemoteRoster();
    for (let i = 1; i <= 30; i++) r.upsert(`p${i}`, st({ x: i }), 0);
    const v = r.visible(0, 0, 1000, REMOTE.maxVisible.medium);
    expect(v).toHaveLength(15);
    expect(v.map((x) => x.uid)[0]).toBe("p1");
    expect(v.some((x) => x.uid === "p16")).toBe(false);
    expect(r.visible(0, 0, 1000, REMOTE.maxVisible.low)).toHaveLength(8);
  });

  it("pemain yang sedang terlihat tidak berkedip saat jaraknya nyaris sama dengan penantang", () => {
    const r = new RemoteRoster();
    r.upsert("a", st({ x: 10 }), 0);
    r.upsert("b", st({ x: 11 }), 0);
    expect(r.visible(0, 0, 1000, 1)[0]?.uid).toBe("a");
    r.upsert("a", st({ x: 11.5 }), 1000);
    r.upsert("b", st({ x: 11 }), 1000);
    expect(r.visible(0, 0, 3000, 1)[0]?.uid).toBe("a");
    r.upsert("a", st({ x: 30 }), 4000);
    expect(r.visible(0, 0, 6000, 1)[0]?.uid).toBe("b");
  });

  it("membuang pemain yang dihapus dan pemain hantu yang tidak pernah memperbarui", () => {
    const r = new RemoteRoster();
    r.upsert("a", st(), 0);
    r.upsert("b", st(), 0);
    r.remove("a");
    expect(r.has("a")).toBe(false);
    expect(r.prune(PRESENCE.staleMs - 1)).toEqual([]);
    r.upsert("c", st(), PRESENCE.staleMs);
    expect(r.prune(PRESENCE.staleMs + 1)).toEqual(["b"]);
    expect(r.size).toBe(1);
  });

  it("batas gambar lebih kecil di q=low daripada q=high", () => {
    expect(REMOTE.maxVisible.low).toBeLessThan(REMOTE.maxVisible.high);
    expect(REMOTE.maxVisible.high).toBeLessThanOrEqual(20);
  });
});
