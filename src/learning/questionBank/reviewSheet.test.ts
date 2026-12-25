import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { algebraBank } from "./algebra";
import { reviewSheet } from "./reviewSheet";

const FILE = "docs/REVIEW_SOAL_FASE10.md";

it("lembar tinjauan sama dengan bank soal", () => {
  const sheet = reviewSheet(algebraBank);
  if (process.env.UPDATE_REVIEW) writeFileSync(FILE, sheet);
  expect(readFileSync(FILE, "utf8").replace(/\r\n/g, "\n")).toBe(sheet);
});
