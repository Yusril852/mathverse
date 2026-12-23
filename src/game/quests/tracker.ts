import { areasAt } from "@/content/quests";

/** Melacak area yang sedang diinjak agar kejadian `visit` hanya dikirim saat masuk. */
export class AreaTracker {
  private inside = new Set<string>();

  /** Id area yang baru dimasuki sejak panggilan sebelumnya. */
  update(x: number, z: number): string[] {
    const now = areasAt(x, z);
    const entered = now.filter((id) => !this.inside.has(id));
    this.inside = new Set(now);
    return entered;
  }

  /** Area yang sedang diinjak akan dilaporkan lagi pada `update` berikutnya (mis. misi baru diambil). */
  reset(): void {
    this.inside.clear();
  }
}
