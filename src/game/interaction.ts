import type { TeacherPlaceId } from "@/game/npc/teacherData";

export type InteractAction =
  | { type: "message"; text: string }
  | { type: "celebrate"; text: string }
  | { type: "nexus" }
  /** Math Guardian: pemberi misi. */
  | { type: "guardian" }
  /** Pak Yusril di dekat titik awal. */
  | { type: "teacher"; place: TeacherPlaceId; text: string }
  /** Benda pajangan yang membuka tanya-jawab (papan, kios, pilar). */
  | { type: "info"; place: TeacherPlaceId; text: string };

export interface Interactable {
  id: string;
  x: number;
  z: number;
  /** Teks petunjuk yang ditampilkan di dekat objek, mis. "Bicara dengan penjaga". */
  prompt: string;
  range?: number;
  action: InteractAction;
}

export const DEFAULT_INTERACT_RANGE = 3.6;

/** Objek terdekat yang berada dalam jangkauan, atau null. */
export function findInteractable(
  px: number,
  pz: number,
  list: readonly Interactable[],
): Interactable | null {
  let best: Interactable | null = null;
  let bestD = Infinity;
  for (const it of list) {
    const d = Math.hypot(it.x - px, it.z - pz);
    if (d <= (it.range ?? DEFAULT_INTERACT_RANGE) && d < bestD) {
      best = it;
      bestD = d;
    }
  }
  return best;
}
