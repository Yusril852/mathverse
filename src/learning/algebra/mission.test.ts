import { describe, it, expect } from "vitest";
import { Scene } from "three";
import { factory } from "@/game/world/factory";
import { repair, stations, tasks } from "./mission";
import { algebraBank, BANK_VERSION } from "@/learning/questionBank/algebra";
import { applyCommand } from "@/learning/progression/verify";
import { expanded } from "@/learning/questionBank/algebra/expanded";
describe("Kerajaan Aljabar", () => {
  it("misi dapat dilanjutkan tanpa hitung ganda", () => {
    const ids = stations.flatMap((s) => tasks(s).map((q) => q.id));
    expect(repair([...ids.slice(0, 9), ...ids.slice(0, 9)])).toEqual({
      counts: [5, 4, 0],
      done: false,
    });
    expect(repair(ids)).toEqual({ counts: [5, 5, 5], done: true });
    expect(repair(expanded.map((q) => q.id)).done).toBe(false);
  });
  it("ketiga robot terhubung ke ruang belajar", () => {
    const world = factory(new Scene());
    world.update(0.016, 0, 0);
    expect(
      world.interactables.filter((i) => i.action.type === "guardian").map((i) => i.prompt),
    ).toEqual(stations.map((s) => s.npc + " · " + s.name));
  });
  it("mesin latihan menilai 180 soal tambahan dalam sesi lengkap", () => {
    const ids = new Set<string>();
    for (let i = 0; i < expanded.length; i += 5) {
      const group = expanded.slice(i, i + 5);
      const answers = group.map((q) => {
        if (q.type !== "short-answer") throw Error(q.id);
        return {
          type: q.type,
          text: q.answer.kind === "number" ? q.answer.value : q.answer.accepted[0]!,
        };
      });
      const { submission, next } = applyCommand(
        { mastered: [...ids] },
        {
          kind: "practice",
          attempt: { questionIds: group.map((q) => q.id), bankVersion: BANK_VERSION, answers },
        },
        1,
      );
      expect(submission?.score).toBe(5);
      next.mastered.forEach((id) => ids.add(id));
    }
    expect(ids.size).toBe(180);
    expect(algebraBank.length).toBe(225);
  });
});
