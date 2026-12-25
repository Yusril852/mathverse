import { afterEach, describe, expect, it, vi } from "vitest";
import type { Attempt } from "@/learning/progression/verify";
import { TIMEOUT_MS } from "./progressStore";
import { practiceSaver } from "./submissionStore";

const send = vi.hoisted(() => vi.fn());
vi.mock("./xp", () => ({ recordProgress: send }));
const summary: Attempt = { questionIds: [], answers: [], bankVersion: 1 };
afterEach(() => {
  send.mockReset();
  vi.useRealTimers();
});

describe("practiceSaver", () => {
  it("menulis sekali tanpa skor klien", async () => {
    send.mockResolvedValue(undefined);
    expect(await practiceSaver("s1")(summary)).toBe("saved");
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith("s1", { kind: "practice", attempt: summary });
  });

  it.each(["cooldown", "limit"])("meneruskan alasan %s dari Firebase", async (reason) => {
    send.mockRejectedValue({ code: "functions/resource-exhausted", details: { reason } });
    expect(await practiceSaver("s1")(summary)).toBe(reason);
  });

  it("tidak menganggap kuota Firebase lain sebagai batas riwayat", async () => {
    send.mockRejectedValue({ code: "functions/resource-exhausted" });
    expect(await practiceSaver("s1")(summary)).toBe("failed");
  });

  it("gagal dan lambat tidak melempar galat", async () => {
    send.mockRejectedValue(new Error("permission-denied"));
    expect(await practiceSaver("s1")(summary)).toBe("failed");
    vi.useFakeTimers();
    send.mockReturnValue(new Promise(() => {}));
    const result = practiceSaver("s1")(summary);
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS);
    expect(await result).toBe("pending");
  });
});
