import { expect, it } from "vitest";
import { geometryBank, sites } from "./bank";
import { validateBank } from "../questionBank/validate";
import { applyCommand } from "../progression/verify";
import { BANK_VERSION } from "../questionBank/all";
import { readFileSync, writeFileSync } from "node:fs";
import { reviewSheet } from "../questionBank/reviewSheet";
it("225 soal geometri unik dan valid", () => {
  expect(validateBank(geometryBank)).toEqual([]);
  expect(new Set(geometryBank.map((q) => q.prompt)).size).toBe(225);
  const file = "docs/REVIEW_SOAL_FASE11.md";
  const sheet = reviewSheet(geometryBank)
    .replace("questionBank/algebra/", "geometry/bank.ts")
    .replace("run reviewSheet", "run src/learning/geometry")
    .replace("Aljabar kelas 7 (Fase 10)", "Geometri kelas 7 (Fase 11)");
  if (process.env.UPDATE_REVIEW) writeFileSync(file, sheet);
  expect(readFileSync(file, "utf8").replace(/\r\n/g, "\n")).toBe(sheet);
});
it("sembilan kelompok dinilai dan membuka dua lencana", () => {
  let mastered: string[] = [];
  for (const site of sites)
    for (const difficulty of [1, 2, 3]) {
      const rows = geometryBank.filter(
        (q) => q.subtopic === site.topic && q.difficulty === difficulty,
      );
      expect(rows.length).toBe(25);
      for (let i = 0; i < 25; i += 5) {
        const batch = rows.slice(i, i + 5);
        const { next } = applyCommand(
          { mastered },
          {
            kind: "practice",
            attempt: {
              bankVersion: BANK_VERSION,
              questionIds: batch.map((q) => q.id),
              answers: batch.map((q) => ({
                type: "short-answer",
                text: q.type === "short-answer" && q.answer.kind === "number" ? q.answer.value : "",
              })),
            },
          },
          1,
        );
        mastered = next.mastered;
        if (mastered.length === 225) {
          expect(next.xp.total).toBe(2250);
          expect(next.achievements.filter((a) => a.status === "unlocked")).toHaveLength(2);
        }
      }
    }
  expect(mastered.length).toBe(225);
});
