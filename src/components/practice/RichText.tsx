import { parseRichText, type Segment } from "@/learning/questionBank/fraction";

export function Fraction({ part }: { part: Extract<Segment, { type: "fraction" }> }) {
  const sign = part.negative ? "−" : "";
  const spoken = `${sign}${part.whole ? `${part.whole} ` : ""}${part.num} per ${part.den}`;
  return (
    <span className="frac-wrap" role="img" aria-label={spoken}>
      {sign}
      {part.whole}
      <span className="frac" aria-hidden="true">
        <span>{part.num}</span>
        <span>{part.den}</span>
      </span>
    </span>
  );
}

/** Teks soal dengan pecahan bersusun. Semua isi dirender sebagai teks biasa, tanpa HTML mentah. */
export function RichText({ text }: { text: string }) {
  const parts = parseRichText(text);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.map((p, i) =>
        p.type === "text" ? <span key={i}>{p.value}</span> : <Fraction key={i} part={p} />,
      )}
    </>
  );
}
