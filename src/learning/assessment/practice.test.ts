import { describe, expect, it } from "vitest";
import { algebraBank } from "@/learning/questionBank/algebra";
import { displayKey, previewFraction } from "@/learning/questionBank/fraction";
import { unorderedExpressions } from "@/learning/questionBank/order";
import { isFinished, next, skip, startPractice, submit } from "./practice";
import { seededRandom } from "./select";

const start = () =>
  startPractice(algebraBank, {
    subtopic: "operasi-aljabar",
    difficulty: 1,
    random: seededRandom("uji"),
  });

describe("sesi latihan", () => {
  it("jawaban kosong minta isi ulang dan tidak dihitung", () => {
    let s = start();
    while (s.items[s.index]!.question.type !== "short-answer") s = next(skip(s));
    const before = s.outcomes.length;
    s = submit(s, { type: "short-answer", text: "  " });
    expect(s.retry).toBe("empty");
    expect(s.feedback).toBeNull();
    expect(s.outcomes).toHaveLength(before);
  });

  it("lewati tercatat terpisah dan sesi bisa selesai", () => {
    let s = start();
    expect(s.items).toHaveLength(5);
    expect(next(s)).toBe(s);
    while (!isFinished(s)) s = next(skip(skip(s)));
    expect(s.outcomes).toEqual(Array(5).fill("skipped"));
  });
});

describe("urutan suku di seluruh teks", () => {
  it("menemukan ekspresi yang tidak baku", () => {
    for (const bad of ["4x − x² + 6", "Sisa 50.000 − 4.000n.", "5a − 3b + a − 4", "7 − n"]) {
      expect(unorderedExpressions(bad), bad).toHaveLength(1);
    }
    for (const ok of ["−x² + 4x + 6", "suku-suku x + 4", "30.000 + 7.000", "2 + (−3) = −1"]) {
      expect(unorderedExpressions(ok), ok).toEqual([]);
    }
  });
});

describe("pecahan untuk UI", () => {
  it("menyusun kunci dan pratinjau ketikan", () => {
    expect(displayKey("3x/4")).toBe("$\\frac{3x}{4}$");
    expect(displayKey("3x+5")).toBe("3x+5");
    expect(previewFraction("-(3x+1)/2")).toMatchObject({ negative: true, num: "3x+1", den: "2" });
    expect(previewFraction("1,5")).toBeNull();
  });
});
