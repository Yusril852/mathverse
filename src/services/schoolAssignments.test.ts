import { expect, it } from "vitest";
import { makeTask, resultScore } from "./schoolAssignments";
import { TOPICS, type SubtopicId } from "@/learning/questionBank/types";
it("setiap subbab dan tingkat mendapat dua paket lima soal tanpa ID berulang", () => {
  for (const subtopic of Object.keys(TOPICS) as SubtopicId[])
    for (const difficulty of [1, 2, 3] as const) {
      const task = makeTask("remedial", subtopic, difficulty, new Date(Date.now() + 60_000));
      expect(task.before).toHaveLength(5);
      expect(task.after).toHaveLength(5);
      expect(new Set([...task.before, ...task.after]).size).toBe(10);
    }
});
it("hasil kosong berbeda dari skor nol", () => {
  expect(resultScore({}, "awal")).toBeUndefined();
  expect(resultScore({ awal: ["incorrect", "skipped"] }, "awal")).toBe(0);
});
