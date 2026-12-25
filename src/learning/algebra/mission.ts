import { algebraBank } from "@/learning/questionBank/algebra";
export const stations = [
  {
    name: "Variable Factory",
    npc: "Vara",
    topic: "unsur-aljabar",
    code: "unsur",
    hint: "Kenali variabel, koefisien, dan konstanta agar sensor mesin menyala.",
    color: "#22d3ee",
  },
  {
    name: "Algebra Laboratory",
    npc: "Sigma",
    topic: "operasi-aljabar",
    code: "operasi",
    hint: "Gabungkan suku sejenis untuk mengatur daya reaktor.",
    color: "#a78bfa",
  },
  {
    name: "Equation Bridge",
    npc: "Delta",
    topic: "pemodelan-aljabar",
    code: "model",
    hint: "Ubah cerita menjadi model matematika untuk menyambungkan jembatan.",
    color: "#fbbf24",
  },
] as const;
export type Station = (typeof stations)[number];
export const tasks = (s: Station) =>
  algebraBank.filter(
    (q) => q.subtopic === s.topic && q.difficulty === 1 && Number(q.id.slice(-2)) <= 5,
  );
export function repair(ids: Iterable<string>) {
  const known = new Set(ids);
  const counts = stations.map((s) => tasks(s).filter((q) => known.has(q.id)).length);
  return { counts, done: counts.every((n) => n === 5) };
}
