import { describe, expect, it } from "vitest";
import { COLLECTIBLES } from "@/content/quests/collectibles";
import { createQuestSession } from "@/services/questSession";
import { PLACES_2D } from "./places2d";

describe("Mode 2D", () => {
  it("ketiga misi pengantar bisa diselesaikan tanpa dunia 3D", () => {
    const session = createQuestSession();
    for (const id of ["hub-selamat-datang", "hub-jelajah", "hub-kristal-angka"]) {
      expect(session.accept(id).ok, id).toBe(true);
      for (const p of PLACES_2D) session.emit(p.event);
      for (const c of COLLECTIBLES) session.emit({ type: "collect", target: c.kind, id: c.id });
      expect(session.turnIn(id).ok, id).toBe(true);
    }
    expect(session.get().rewards.xp.total).toBe(60);
  });
});
