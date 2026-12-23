import { describe, expect, it } from "vitest";
import { TEACHER_TOPICS } from "@/game/npc/teacherData";
import { createQuestSession } from "@/services/questSession";
import { journal, spawnGreeting, tracker } from "./view";

describe("sapaan Pak Yusril mengikuti status Selamat Datang", () => {
  it("tidak memakai honorifik ganda", () => {
    expect(JSON.stringify(TEACHER_TOPICS)).not.toMatch(/Bapak Pak/);
  });

  it("belum diambil, aktif, siap serah, selesai", () => {
    const s = createQuestSession();
    expect(spawnGreeting(s.get())).toBe(TEACHER_TOPICS.spawn.greeting);

    s.accept("hub-selamat-datang");
    s.emit({ type: "talk", target: "pak-yusril" });
    expect(spawnGreeting(s.get())).toContain("baca dulu Papan Misi");
    expect(spawnGreeting(s.get())).not.toContain("orb");

    s.emit({ type: "interact", target: "quest-board" });
    expect(spawnGreeting(s.get())).toContain("menyerahkan");

    s.turnIn("hub-selamat-datang");
    expect(spawnGreeting(s.get())).not.toMatch(/orb|penjaga/);
  });
});

describe("jurnal dan penanda HUD", () => {
  it("memindahkan misi antar tab dan menghitung tujuan", () => {
    const s = createQuestSession();
    expect(tracker(s.get())).toBeNull();
    expect(journal(s.get())).toMatchObject({ locked: 2, xp: 0 });
    expect(journal(s.get()).available).toHaveLength(1);

    s.accept("hub-selamat-datang");
    expect(tracker(s.get())).toMatchObject({ line: "Sapa Pak Yusril", done: 0, total: 2 });
    s.emit({ type: "talk", target: "pak-yusril" });
    s.emit({ type: "interact", target: "quest-board" });
    expect(tracker(s.get())).toMatchObject({ line: "Serahkan ke Math Guardian", done: 2 });
    expect(journal(s.get()).active).toHaveLength(1);

    s.turnIn("hub-selamat-datang");
    expect(tracker(s.get())).toBeNull();
    expect(journal(s.get()).completed).toHaveLength(1);
    expect(journal(s.get()).xp).toBe(10);
  });
});
