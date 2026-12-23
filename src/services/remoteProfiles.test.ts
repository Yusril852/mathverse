import { describe, expect, it, vi } from "vitest";
import { createProfileCache } from "./remoteProfiles";

describe("createProfileCache", () => {
  it("membaca satu uid paling banyak sekali walau diminta berkali-kali", async () => {
    const fetcher = vi.fn(async () => ({
      publicUsername: "Aljabar-7K4M2",
      avatarConfig: { skin: "#fff", shirt: "#000" },
    }));
    const get = createProfileCache(fetcher);
    const [a, b] = await Promise.all([get("u1"), get("u1")]);
    await get("u1");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(a).toEqual({ name: "Aljabar-7K4M2", skin: "#fff", shirt: "#000" });
    expect(b).toBe(a);
  });

  it("memakai nama Pemain bila profil tidak ada atau gagal dibaca, tanpa membaca ulang", async () => {
    const fetcher = vi.fn(async (uid: string) => {
      if (uid === "x") throw new Error("izin ditolak");
      return null;
    });
    const get = createProfileCache(fetcher);
    expect((await get("kosong")).name).toBe("Pemain");
    expect((await get("x")).name).toBe("Pemain");
    await get("x");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
