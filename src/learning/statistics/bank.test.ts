import { expect, it } from "vitest";
import { statisticsBank, statsTopics } from "./bank";
import { questionBank } from "../questionBank/all";
import { validateBank } from "../questionBank/validate";
import { gradeSession } from "../progression/verify";
import { readFileSync, writeFileSync } from "node:fs";
import { reviewSheet } from "../questionBank/reviewSheet";
it("bank nasional 900 soal dengan 25 per tingkat untuk tiap subbab statistika", () => {
  expect(questionBank).toHaveLength(900);
  expect(validateBank(questionBank)).toEqual([]);
  expect(new Set(statisticsBank.map((q) => q.prompt)).size).toBe(450);
  for (const topic of statsTopics)
    for (const difficulty of [1, 2, 3]) {
      const group = statisticsBank.filter(
        (q) => q.subtopic === topic && q.difficulty === difficulty,
      );
      expect(group).toHaveLength(25);
      for (let i = 0; i < 25; i += 5) {
        const batch = group.slice(i, i + 5);
        expect(
          gradeSession({
            bankVersion: 1,
            questionIds: batch.map((q) => q.id),
            answers: batch.map((q) => {
              if (q.type !== "short-answer") throw Error(q.id);
              return {
                type: "short-answer",
                text: q.answer.kind === "number" ? q.answer.value : q.answer.accepted[0]!,
              };
            }),
          }).score,
        ).toBe(5);
      }
    }
  const file = "docs/REVIEW_SOAL_FASE12.md";
  const content = reviewSheet(statisticsBank)
    .replace("Aljabar kelas 7 (Fase 10)", "Statistika kelas 7 (Fase 12)")
    .replace("questionBank/algebra/", "statistics/bank.ts")
    .replace("run reviewSheet", "run src/learning/statistics");
  if (process.env.UPDATE_REVIEW) writeFileSync(file, content);
  expect(readFileSync(file, "utf8").replace(/\r\n/g, "\n")).toBe(content);
});
