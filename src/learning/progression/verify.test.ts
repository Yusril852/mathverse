import { describe, it, expect } from "vitest";
import { algebraBank, BANK_VERSION } from "@/learning/questionBank/algebra";
import { applyCommand, type Command, type Attempt } from "./verify";
const attempt: Attempt = {
  questionIds: algebraBank.slice(0, 5).map((q) => q.id),
  bankVersion: BANK_VERSION,
  answers: [
    null,
    { type: "short-answer", text: "-8" },
    { type: "true-false", value: true },
    null,
    null,
  ],
};
const practice = {
  kind: "practice" as const,
  attempt,
  xp: 999,
  score: 5,
  outcomes: Array(5).fill("correct"),
};
describe("Verifikasi server", () => {
  it("menilai ulang dan menolak XP ganda", () => {
    const { next, submission } = applyCommand({}, practice, 1);
    expect(submission?.score).toBe(1);
    expect(submission).not.toHaveProperty("answers");
    expect(next.xp.total).toBe(5);
    expect(applyCommand(next, practice, 2).next).toEqual(next);
  });
  it("menolak sesi palsu", () => {
    for (const patch of [
      { bankVersion: 0 },
      { answers: [] },
      { answers: Array(5).fill(null) },
      { questionIds: Array(5).fill(attempt.questionIds[0]) },
      { questionIds: algebraBank.slice(1, 6).map((q) => q.id) },
    ]) {
      expect(() =>
        applyCommand({}, { ...practice, attempt: { ...attempt, ...patch } }, 1),
      ).toThrow();
    }
  });
  it("memerlukan seluruh tujuan dan menolak kristal palsu", () => {
    const target = "hub-selamat-datang";
    const base: Command = {
      kind: "quests",
      checkpoint: null,
      actions: [
        { type: "accept", target },
        { type: "turnIn", target },
      ],
    };
    const { next } = applyCommand({}, base, 1);
    expect(next.xp.total).toBe(0);
    const finish: Command = {
      ...base,
      actions: [
        { type: "talk", target: "pak-yusril" },
        { type: "interact", target: "quest-board" },
        { type: "turnIn", target },
      ],
    };
    const done = applyCommand(next, finish, 2).next;
    expect(applyCommand(done, finish, 3).next.xp.total).toBe(10);
    expect(applyCommand(done, practice, 4).next.xp.total).toBe(15);
    expect(() =>
      applyCommand(
        done,
        { ...base, actions: [{ type: "collect", id: "fake", target: "kristal-angka" }] },
        5,
      ),
    ).toThrow();
  });
});
