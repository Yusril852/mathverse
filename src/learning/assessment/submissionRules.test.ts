import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { questionBank, BANK_VERSION } from "@/learning/questionBank/all";
import { TOPICS } from "@/learning/questionBank/types";
import { PRACTICE_SIZE } from "./practice";

const rules = readFileSync("pilot/firestore.rules", "utf8");
const block = rules.slice(rules.indexOf("match /submissions/"));
const mapMatch = rules.match(/function SUBTOPIC_CODES\(\) \{\s*return \{([^}]+)\};\s*\}/);
const codes = Object.fromEntries(
  [...(mapMatch?.[1] ?? "").matchAll(/'([a-z-]+)': '([a-z-]+)'/g)].map((m) => [m[1], m[2]]),
);

describe("firestore.rules sinkron dengan bank soal", () => {
  it("versi bank, subbab, ukuran sesi, dan batas mastered", () => {
    expect(block).toContain(`function BANK_VERSION() { return ${BANK_VERSION}; }`);
    expect(Object.keys(codes).sort()).toEqual(Object.keys(TOPICS).sort());
    expect(rules).toContain(`d.questionIds.size() == ${PRACTICE_SIZE}`);
    expect(block).toContain(`o.size() == ${PRACTICE_SIZE}`);
    expect(rules).toContain(`d.mastered.size() <= ${questionBank.length}`);
  });

  it("id soal tiap kelompok sama dengan pola di rules dan levelIds", () => {
    for (const difficulty of [1, 2, 3]) {
      const levelMatch = rules.match(
        new RegExp(`function level${difficulty}Ids\\(\\) \\{ return '([^']+)'.split\\(','\\); \\}`),
      );
      const levelIds = (levelMatch?.[1] ?? "").split(",");
      const expectedLevelIds: string[] = [];
      for (const [subtopic, code] of Object.entries(codes)) {
        const domain = subtopic.endsWith("-aljabar")
          ? "alj"
          : ["sudut", "sebangun", "segitiga"].includes(subtopic)
            ? "geo"
            : "stat";
        const expected = Array.from(
          { length: 25 },
          (_, i) => `${domain}-${code}-${difficulty}-${String(i + 1).padStart(2, "0")}`,
        );
        const ids = questionBank
          .filter((q) => q.subtopic === subtopic && q.difficulty === difficulty)
          .map((q) => q.id);
        expect(ids).toEqual(expected);
        expectedLevelIds.push(...expected);
      }
      expect(levelIds.sort()).toEqual(expectedLevelIds.sort());
    }
  });
});
