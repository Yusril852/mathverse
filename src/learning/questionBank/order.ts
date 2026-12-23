import { isStandardOrder, normalizeText, parseTerms } from "@/learning/assessment/normalize";

const TERM = String.raw`(?:\d+(?:[.,]\d+)*(?:[a-z]{1,3}(?![a-z]))?[²³]?|(?<![A-Za-z])[a-z](?![A-Za-z])[²³]?)`;
const RUN = new RegExp(String.raw`(?:(?<![\w)])[−-])?${TERM}(?:\s*[+−-]\s*${TERM})+`, "g");

/** Potongan ekspresi di dalam teks (termasuk di dalam token pecahan) yang urutan sukunya tidak baku. */
export function unorderedExpressions(text: string): string[] {
  return (text.match(RUN) ?? []).filter((run) => {
    const plain = normalizeText(run).replace(/ /g, "").replace(/²/g, "^2").replace(/³/g, "^3");
    return parseTerms(plain, false) !== null && !isStandardOrder(plain);
  });
}
