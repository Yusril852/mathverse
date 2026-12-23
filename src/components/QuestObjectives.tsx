import type { ObjectiveRow } from "@/game/quests/engine";

export function QuestObjectives({ rows }: { rows: ObjectiveRow[] }) {
  if (rows.length === 0) return null;
  return (
    <ul className="quest-objectives">
      {rows.map(({ def, count, done }) => (
        <li key={def.id} className={done ? "done" : undefined}>
          {done ? "✓" : "○"} {def.text}
          {def.count > 1 && ` (${count}/${def.count})`}
        </li>
      ))}
    </ul>
  );
}
