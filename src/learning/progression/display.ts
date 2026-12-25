import { questionBank } from "@/learning/questionBank/all";
import { statisticsBank } from "@/learning/statistics/bank";
import { TOPICS } from "@/learning/questionBank/types";
import { geometryBank } from "@/learning/geometry/bank";
import { repair } from "@/learning/algebra/mission";
import { QUESTS } from "@/content/quests";
import { sanitizeProgress } from "@/game/quests/sanitize";
import { algebraBank } from "@/learning/questionBank/algebra";
import { computeProgression } from "./engine";
import { EXPLORER_PER_SUBTOPIC, EXPLORER_SUBTOPICS } from "./rules";

export function displayProgress(data?: { quests?: unknown; mastered?: unknown }) {
  const mastered = new Set<string>(Array.isArray(data?.mastered) ? data.mastered : []);
  const completedQuests = sanitizeProgress(data?.quests).completed;
  const result = computeProgression({
    mastered,
    completedQuests,
  });
  const topics = EXPLORER_SUBTOPICS.map((id) => ({
    id,
    count: Math.min(
      EXPLORER_PER_SUBTOPIC,
      algebraBank.filter((q) => q.subtopic === id && mastered.has(q.id)).length,
    ),
  }));
  const rewards = [
    ...(repair(mastered).done ? ["Medali · Teknisi Aljabar"] : []),
    ...QUESTS.filter((q) => Object.hasOwn(completedQuests, q.questId)).map(
      (q) => "Medali · " + q.name,
    ),
    ...result.achievements.filter((a) => a.status === "unlocked").map((a) => "Lencana · " + a.name),
  ];
  const mastery = {
    correct: algebraBank.filter((q) => mastered.has(q.id)).length,
    total: algebraBank.length,
  };
  return {
    ...result,
    geometry: geometryBank.filter((q) => mastered.has(q.id)).length,
    statistics: statisticsBank.filter((q) => mastered.has(q.id)).length,
    badgeCounts: Object.keys(TOPICS).map((id) => ({
      id: id as keyof typeof TOPICS,
      count: Math.min(
        EXPLORER_PER_SUBTOPIC,
        questionBank.filter((q) => q.subtopic === id && mastered.has(q.id)).length,
      ),
    })),
    rewards,
    mastery,
    topics,
    remaining: result.level.needed - result.level.into,
  };
}
