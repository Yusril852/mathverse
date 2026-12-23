import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichText } from "./RichText";

const html = (text: string) => renderToStaticMarkup(createElement(RichText, { text }));

describe("RichText", () => {
  it("merender pecahan bersusun dengan bacaan untuk pembaca layar", () => {
    const out = html("Hasil $\\frac{3x}{4}$");
    expect(out).toContain('aria-label="3x per 4"');
    expect(out).toContain('class="frac"');
    expect(out).not.toContain("\\frac");
  });

  it("teks berisi tag tetap di-escape", () => {
    expect(html("<img src=x>")).not.toContain("<img");
  });
});
