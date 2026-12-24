import { describe, expect, it, vi } from "vitest";
import { listSubmissions, SUBMISSION_PAGE } from "./submissionAdmin";

const getDocs = vi.hoisted(() => vi.fn());
vi.mock("firebase/firestore", () => ({
  collection: () => "submissions",
  getDocs,
  query: (...parts: unknown[]) => parts,
  orderBy: (field: string, dir: string) => `orderBy:${field}:${dir}`,
  startAfter: () => "startAfter",
  limit: (n: number) => `limit:${n}`,
}));
vi.mock("@/firebase/app", () => ({ requireFirebase: () => ({ db: {} }) }));

const docs = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `${i}`, data: () => ({}) }));

describe("listSubmissions", () => {
  it("selalu dibatasi dan terbaru dulu", async () => {
    getDocs.mockResolvedValue({ docs: docs(SUBMISSION_PAGE) });
    const page = await listSubmissions();
    expect(getDocs).toHaveBeenLastCalledWith(["submissions", "orderBy:createdAt:desc", "limit:20"]);
    await listSubmissions(page.cursor);
    expect(getDocs.mock.lastCall![0]).toContain("startAfter");
  });

  it("tanpa halaman berikutnya bila hasil kurang dari batas", async () => {
    getDocs.mockResolvedValue({ docs: docs(3) });
    expect((await listSubmissions()).cursor).toBeNull();
  });
});
