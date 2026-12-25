import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { algebraBank, BANK_VERSION } from "@/learning/questionBank/algebra";
import { ALGEBRA_SUBTOPICS } from "@/learning/questionBank/types";
import { PRACTICE_SIZE } from "./practice";

const rules = readFileSync("firestore.rules", "utf8");
const block = rules.slice(rules.indexOf("match /submissions/"));
const codes = Object.fromEntries(
  [...block.matchAll(/'([a-z]+-aljabar)': '([a-z]+)'/g)].map((m) => [m[1], m[2]]),
);

describe("firestore.rules sinkron dengan bank soal", () => {
  it("versi bank, subbab, dan ukuran sesi", () => {
    expect(block).toContain(`function BANK_VERSION() { return ${BANK_VERSION}; }`);
    expect(Object.keys(codes)).toEqual(Object.keys(ALGEBRA_SUBTOPICS));
    expect(block).toContain(`d.questionIds.size() == ${PRACTICE_SIZE}`);
    expect(block).toContain(`o.size() == ${PRACTICE_SIZE}`);
  });

  it("id soal tiap kelompok sama dengan pola di rules", () => {
    for (const [subtopic, code] of Object.entries(codes)) {
      for (const difficulty of [1, 2, 3]) {
        const ids = algebraBank
          .filter((q) => q.subtopic === subtopic && q.difficulty === difficulty)
          .map((q) => q.id);
        expect(ids).toEqual(
          Array.from(
            { length: 25 },
            (_, i) => `alj-${code}-${difficulty}-${String(i + 1).padStart(2, "0")}`,
          ),
        );
      }
    }
  });
});
