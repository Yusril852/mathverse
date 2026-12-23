import { afterEach, describe, expect, it, vi } from "vitest";
import type { PracticeSummary } from "@/learning/assessment/submission";
import { TIMEOUT_MS } from "./progressStore";
import { practiceSaver } from "./submissionStore";

const setDoc = vi.hoisted(() => vi.fn());
vi.mock("firebase/firestore", () => ({
  collection: () => ({}),
  doc: () => ({}),
  getDoc: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: () => "waktu-server",
  setDoc,
}));
vi.mock("@/firebase/app", () => ({ requireFirebase: () => ({ db: {} }) }));

const summary = { kind: "latihan-mandiri", score: 1 } as PracticeSummary;
afterEach(() => {
  setDoc.mockReset();
  vi.useRealTimers();
});

describe("practiceSaver", () => {
  it("menulis sekali dengan uid dan waktu server", async () => {
    setDoc.mockResolvedValue(undefined);
    expect(await practiceSaver("s1")(summary)).toBe("saved");
    expect(setDoc).toHaveBeenCalledOnce();
    expect(setDoc.mock.calls[0]![1]).toEqual({ ...summary, uid: "s1", createdAt: "waktu-server" });
  });

  it("gagal dan lambat tidak melempar galat", async () => {
    setDoc.mockRejectedValue(new Error("permission-denied"));
    expect(await practiceSaver("s1")(summary)).toBe("failed");
    vi.useFakeTimers();
    setDoc.mockReturnValue(new Promise(() => {}));
    const result = practiceSaver("s1")(summary);
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS);
    expect(await result).toBe("pending");
  });
});
