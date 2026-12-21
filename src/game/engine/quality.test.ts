import { describe, expect, it } from "vitest";
import { getQualityPreset, parseQuality } from "./quality";

describe("quality", () => {
  it("parseQuality menerima tiga level dan default medium", () => {
    expect(parseQuality("low")).toBe("low");
    expect(parseQuality("high")).toBe("high");
    expect(parseQuality("ultra")).toBe("medium");
    expect(parseQuality(null)).toBe("medium");
  });
  it("preset low lebih ringan daripada high", () => {
    expect(getQualityPreset("low").pixelRatio).toBeLessThan(getQualityPreset("high").pixelRatio);
    expect(getQualityPreset("low").fogFar).toBeLessThan(getQualityPreset("high").fogFar);
  });
});
