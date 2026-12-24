import { describe, expect, it } from "vitest";
import { filterSubmissions, parseSubmission } from "./submissionView";

const data = {
  uid: "s1",
  subtopic: "unsur-aljabar",
  difficulty: 2,
  questionIds: ["a", "b", "c", "d", "e"],
  outcomes: ["correct", "skipped", "correct", "incorrect", "skipped"],
  score: 99,
  createdAt: { toDate: () => new Date(0) },
};

describe("hasil latihan untuk admin", () => {
  it("membaca dokumen dan menghitung skor dari hasil, bukan dari angka kiriman", () => {
    expect(parseSubmission("x", data)).toMatchObject({ score: 2, skipped: 2, uid: "s1" });
  });

  it("melewati dokumen yang bentuknya tidak dikenal", () => {
    for (const bad of [
      undefined,
      { ...data, uid: 1 },
      { ...data, subtopic: "toString" },
      { ...data, difficulty: 9 },
      { ...data, outcomes: ["correct"] },
      { ...data, outcomes: ["a", "b", "c", "d", "e"] },
    ]) {
      expect(parseSubmission("x", bad)).toBeNull();
    }
  });

  it("menyaring subbab, tingkat, dan kelas", () => {
    const rows = [parseSubmission("x", data)!];
    const classOf = () => "7A";
    expect(filterSubmissions(rows, { difficulty: 2, classId: "7A" }, classOf)).toHaveLength(1);
    expect(filterSubmissions(rows, { classId: "7B" }, classOf)).toHaveLength(0);
    expect(filterSubmissions(rows, { subtopic: "operasi-aljabar" }, classOf)).toHaveLength(0);
  });
});
