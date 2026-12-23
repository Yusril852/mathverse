import type { Tracker } from "@/game/quests/view";

/** Penanda tujuan di HUD sekaligus tombol pembuka Jurnal Misi. */
export function QuestTracker({ tracker, onOpen }: { tracker: Tracker | null; onOpen: () => void }) {
  return (
    <button type="button" className="quest-tracker" onClick={onOpen}>
      <strong>{tracker ? tracker.name : "Jurnal Misi"}</strong>
      {tracker && (
        <span>
          {tracker.line} ({tracker.done}/{tracker.total})
        </span>
      )}
    </button>
  );
}
