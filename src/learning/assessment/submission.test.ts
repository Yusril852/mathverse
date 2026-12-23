import { describe, expect, it } from "vitest";
import { algebraBank } from "@/learning/questionBank/algebra";
import { next, skip, startPractice, submit, type PracticeState } from "./practice";
import { summarizeSession } from "./submission";

const start = () => startPractice(algebraBank, { subtopic: "unsur-aljabar", difficulty: 2 });

/** Selesaikan sesi; `answerFirst` menjawab soal pertama, sisanya dilewati. */
function finish(answerFirst: boolean): PracticeState {
  let s = start();
  const q = s.items[0]!.question;
  if (answerFirst) {
    s = submit(
      s,
      q.type === "multiple-choice"
        ? { type: q.type, optionId: q.correctOptionId }
        : q.type === "true-false"
          ? { type: q.type, value: q.correct }
          : {
              type: q.type,
              text: q.answer.kind === "number" ? q.answer.value : q.answer.accepted[0]!,
            },
    );
  } else s = skip(s);
  s = next(s);
  while (s.items[s.index]) s = next(skip(s));
  return s;
}

describe("ringkasan sesi", () => {
  it("memuat hanya metadata latihan", () => {
    const record = summarizeSession(finish(true))!;
    expect(record).toMatchObject({
      kind: "latihan-mandiri",
      subtopic: "unsur-aljabar",
      difficulty: 2,
      score: 1,
      outcomes: ["correct", "skipped", "skipped", "skipped", "skipped"],
    });
    expect(Object.keys(record).sort()).toEqual([
      "bankVersion",
      "difficulty",
      "kind",
      "outcomes",
      "questionIds",
      "score",
      "subtopic",
    ]);
  });

  it("tidak menghasilkan apa pun bila belum selesai atau semua dilewati", () => {
    expect(summarizeSession(start())).toBeNull();
    expect(summarizeSession(next(skip(start())))).toBeNull();
    expect(summarizeSession(finish(false))).toBeNull();
  });
});
