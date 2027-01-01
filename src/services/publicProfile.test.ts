import { expect, it, vi } from "vitest";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { getPublicProfile } from "./publicProfile";
vi.mock("@/firebase/app", () => ({ requireFirebase: () => ({ db: {} }) }));
vi.mock("firebase/firestore", () => ({
  doc: vi.fn(),
  getDoc: async () => ({ exists: () => true, data: () => ({ uid: "old", avatarConfig: null }) }),
}));
it("profil lama dengan avatar null tetap bisa membuka beranda", async () => {
  expect(await getPublicProfile("old")).toEqual({
    uid: "old",
    avatarConfig: DEFAULT_AVATAR_CONFIG,
  });
});
