import { describe, expect, it } from "vitest";
import { poseFor } from "./animation";
import { AVATAR_SLOTS, createAvatarRig } from "./createAvatar";

const look = { skin: "#f1c27d", shirt: "#22d3ee" };

describe("createAvatarRig", () => {
  it("menyediakan semua slot kustomisasi sebagai anak rig", () => {
    const rig = createAvatarRig(look);
    for (const s of AVATAR_SLOTS) {
      expect(rig.slots[s].name).toBe(`slot:${s}`);
      expect(rig.slots[s].parent).not.toBeNull();
    }
  });
  it("slot senjata menempel di tangan kanan dan sepatu di kaki masing-masing", () => {
    const rig = createAvatarRig(look);
    expect(rig.slots.weapon.parent?.name).toBe("armR");
    expect(rig.slots.shoeL.parent?.name).toBe("legL");
    expect(rig.slots.shoeR.parent?.name).toBe("legR");
  });
  it("applyPose menggerakkan lengan dan kaki", () => {
    const rig = createAvatarRig(look);
    rig.applyPose(poseFor("victory", 0));
    const armR = rig.object.getObjectByName("armR");
    expect(armR?.rotation.x).toBeLessThan(-2.4);
    rig.applyPose(poseFor("walk", 0.1));
    const legL = rig.object.getObjectByName("legL");
    expect(Math.abs(legL?.rotation.x ?? 0)).toBeGreaterThan(0.1);
  });
  it("setAppearance mengganti warna kulit dan baju", () => {
    const rig = createAvatarRig(look);
    rig.setAppearance({ skin: "#ffffff", shirt: "#ff0000" });
    let found = 0;
    rig.object.traverse((o) => {
      const m = (o as { material?: { color?: { getHexString(): string } } }).material;
      if (m?.color?.getHexString() === "ff0000") found++;
    });
    expect(found).toBeGreaterThan(0);
  });
});
