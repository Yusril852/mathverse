import { NPC, QUESTS } from "@/content/quests";
import { COLLECTIBLES } from "@/content/quests/collectibles";
import { acceptQuest, applyEvent, turnInQuest } from "@/game/quests/engine";
import { sanitizeProgress } from "@/game/quests/sanitize";
import type { GameEvent, PlayerProgress } from "@/game/quests/types";
import { gradeAnswer, type Answer } from "@/learning/assessment/grade";
import { PRACTICE_SIZE, type Outcome } from "@/learning/assessment/practice";
import type { PracticeSummary } from "@/learning/assessment/submission";
import { algebraBank, BANK_VERSION } from "@/learning/questionBank/algebra";
import { computeProgression, masteredQuestions } from "./engine";

export type Action = GameEvent | { type: "accept" | "turnIn"; target: string };
export interface Attempt {
  questionIds: string[];
  answers: (Answer | null)[];
  bankVersion: number;
}
export type Command =
  | { kind: "practice"; attempt: Attempt }
  | { kind: "quests"; actions: Action[]; checkpoint: PlayerProgress["checkpoint"] };

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error("Data progres tidak valid");
}

export function gradeSession({ questionIds, answers, bankVersion }: Attempt): PracticeSummary {
  check(
    bankVersion === BANK_VERSION &&
      Array.isArray(questionIds) &&
      questionIds.length === PRACTICE_SIZE &&
      new Set(questionIds).size === PRACTICE_SIZE &&
      Array.isArray(answers) &&
      answers.length === PRACTICE_SIZE,
  );
  const first = algebraBank.find((q) => q.id === questionIds[0]);
  check(first);
  const { subtopic, difficulty } = first;
  const outcomes = questionIds.map((id, i): Outcome => {
    const q = algebraBank.find((q) => q.id === id);
    check(q && q.subtopic === subtopic && q.difficulty === difficulty);
    const a = answers[i];
    if (a === null) return "skipped";
    check(a && (a.type !== "short-answer" || typeof a.text === "string"));
    const { status } = gradeAnswer(q, a);
    check(status !== "invalid");
    return status;
  });
  check(outcomes.some((o) => o !== "skipped"));
  return {
    kind: "latihan-mandiri",
    bankVersion,
    questionIds,
    subtopic,
    difficulty,
    outcomes,
    score: outcomes.filter((o) => o === "correct").length,
  };
}

export function replay(progress: PlayerProgress, actions: Action[], now: number) {
  check(Array.isArray(actions) && actions.length > 0 && actions.length <= 64);
  for (const a of actions) {
    check(typeof a.target === "string");
    if (a.type === "accept" || a.type === "turnIn") {
      check(QUESTS.some((q) => q.questId === a.target));
      const step = a.type === "accept" ? acceptQuest : turnInQuest;
      progress = step(progress, a.target, NPC.guardian, now).progress;
    } else {
      check(["collect", "talk", "visit", "interact"].includes(a.type));
      if (a.type === "collect")
        check(COLLECTIBLES.some((c) => c.kind === a.target && c.id === a.id));
      progress = applyEvent(progress, a as GameEvent).progress;
    }
  }
  return progress;
}

export function summary(quests: PlayerProgress, ids: Iterable<string>) {
  const mastered = masteredQuestions([], ids);
  return {
    quests,
    mastered,
    ...computeProgression({ completedQuests: quests.completed, mastered }),
  };
}

export function applyCommand(
  old: { quests?: unknown; mastered?: string[] },
  command: Command,
  now: number,
) {
  let quests = sanitizeProgress(old.quests);
  const ids = new Set(old.mastered);
  let submission: PracticeSummary | undefined;
  if (command.kind === "practice") {
    submission = gradeSession(command.attempt);
    submission.questionIds.forEach((id, i) => {
      if (submission?.outcomes[i] === "correct") ids.add(id);
    });
  } else {
    check(command.kind === "quests");
    quests = replay(quests, command.actions, now);
    quests.checkpoint = sanitizeProgress({ checkpoint: command.checkpoint }).checkpoint;
  }
  return { next: summary(quests, ids), submission };
}
