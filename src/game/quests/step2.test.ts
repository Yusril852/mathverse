import { describe, expect, it } from "vitest";
import { COLLECTIBLES, CRYSTAL_KIND } from "@/content/quests";
import { createCrystalField } from "@/game/world/crystals";
import { createQuestSession, getQuestSession } from "@/services/questSession";
import { AreaTracker } from "./tracker";
import { crystalState, describeEvents, guardianState, questNote } from "./view";

describe("AreaTracker", () => {
  it("melapor sekali saat masuk, dan lagi setelah reset", () => {
    const t = new AreaTracker();
    expect(t.update(0, 20)).toEqual(["plaza-komunitas"]);
    expect(t.update(0, 20)).toEqual([]);
    t.reset();
    expect(t.update(0, 20)).toEqual(["plaza-komunitas"]);
  });
});

describe("alur misi lewat sesi", () => {
  it("tawarkan, progres, serahkan sampai kristal selesai", () => {
    const s = createQuestSession();
    const take = () => {
      const g = guardianState(s.get());
      if (g.kind === "done") throw new Error("habis");
      expect(g.kind).toBe("offer");
      expect(s.accept(g.quest.questId).ok).toBe(true);
      return g.quest.questId;
    };

    let id = take();
    expect(guardianState(s.get()).kind).toBe("progress");
    s.emit({ type: "talk", target: "pak-yusril" });
    s.emit({ type: "interact", target: "quest-board" });
    expect(guardianState(s.get()).kind).toBe("ready");
    expect(questNote(s.get())?.hint).toContain("Serahkan");
    expect(describeEvents(s.turnIn(id).events)).toContain("+10 XP");

    id = take();
    for (const target of ["plaza-komunitas", "depan-toko-item"]) s.emit({ type: "visit", target });
    for (const target of ["community-plaza", "main-portal"]) s.emit({ type: "interact", target });
    s.turnIn(id);

    expect(crystalState(s.get()).mode).toBe("idle");
    id = take();
    expect(crystalState(s.get()).mode).toBe("active");
    for (const c of COLLECTIBLES) s.emit({ type: "collect", target: CRYSTAL_KIND, id: c.id });
    expect(crystalState(s.get()).mode).toBe("done");
    s.turnIn(id);
    expect(guardianState(s.get())).toEqual({ kind: "done" });
    expect(questNote(s.get())).toBeNull();
    expect(s.get().rewards.xp.total).toBe(60);
  });

  it("sesi terpisah per akun", () => {
    expect(getQuestSession("a")).toBe(getQuestSession("a"));
    expect(getQuestSession("a")).not.toBe(getQuestSession("b"));
  });
});

describe("Kristal Angka di dunia", () => {
  const [first] = COLLECTIBLES;

  it("redup dan tidak bisa dipungut sebelum misi; petunjuk muncul", () => {
    const f = createCrystalField();
    expect(f.pickup(first!.x, first!.z)).toBeNull();
    expect(f.hintAt(first!.x, first!.z)).toBe(first!.value);
  });

  it("dipungut sekali saat aktif, dan hilang saat selesai", () => {
    const f = createCrystalField();
    f.setState({ mode: "active", found: [] });
    expect(f.pickup(first!.x, first!.z)).toBe(first!.id);
    expect(f.pickup(first!.x, first!.z)).toBeNull();
    f.setState({ mode: "done", found: [] });
    expect(f.object.children.every((c) => !c.visible)).toBe(true);
  });
});
