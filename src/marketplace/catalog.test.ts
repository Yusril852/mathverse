import { describe, it, expect, vi } from "vitest";
import { Group } from "three";
vi.mock("three/examples/jsm/loaders/GLTFLoader.js", () => ({
  GLTFLoader: class { load(_url: string, onLoad: (value: { scene: Group }) => void) { onLoad({ scene: new Group() }); } },
}));
import { basket, catalog, dress, sanitize, slots } from "./catalog";
import { createAvatarRig } from "@/game/avatar/createAvatar";
describe("Koleksi avatar", () => {
  it("setiap slot punya pilihan gratis dan berbayar", () => {
    expect(new Set(catalog.map((i) => i.id)).size).toBe(catalog.length);
    for (const key of Object.keys(slots)) {
      const items = catalog.filter((i) => i.slot === key);
      expect(items.some((i) => !i.price)).toBe(true);
      expect(items.some((i) => i.price >= 1000 && i.price <= 2000)).toBe(true);
    }
  });
  it("menolak slot salah dan hak yang dicabut", () => {
    expect(sanitize({ armor: "head_free", head: "head_prism", shoes: "shoes_free" }, [])).toEqual({
      shoes: "shoes_free",
    });
    expect(sanitize({ head: "head_prism" }, ["head_prism"])).toEqual({ head: "head_prism" });
  });
  it("kostum menggantikan baju dan zirah dua arah", () => {
    const costume = catalog.find((i) => i.id === "costume_free")!;
    const body = catalog.find((i) => i.id === "body_free")!;
    const start = { body: "body_free", armor: "armor_free", head: "head_free" };
    const result = dress(start, costume);
    expect(result).toEqual({ costume: "costume_free", head: "head_free" });
    expect(dress(result, body)).toEqual({ body: "body_free", head: "head_free" });
    expect(start.armor).toBe("armor_free");
  });
  it("keranjang mengabaikan duplikat, item asing, gratis, dan milik sendiri", () => {
    const items = basket(
      ["head_free", "head_prism", "head_prism", "armor_prism", "?", "effect_prism"],
      ["armor_prism"],
    );
    expect(items.reduce((n, i) => n + i.price, 0)).toBe(2500);
  });
  it("semua model bisa dipasang dan dilepas tanpa sisa", () => {
    const base = { skin: "#aabbcc", shirt: "#221133" };
    const rig = createAvatarRig(base);
    for (const i of catalog) {
      rig.setAppearance({ ...base, look: dress({}, i) });
      if (i.slot === "shoes" && !i.model) {
        expect(rig.slots.shoeL.children.length).toBeGreaterThan(0);
        expect(rig.slots.shoeR.children.length).toBeGreaterThan(0);
      } else expect(rig.slots[i.slot === "shoes" ? "costume" : i.slot].children.length).toBeGreaterThan(0);
      rig.setAppearance(base);
      expect(Object.values(rig.slots).flatMap((s) => s.children)).toHaveLength(0);
    }
    rig.dispose();
  });
});
