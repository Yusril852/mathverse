import * as THREE from "three";
import { expect, it } from "vitest";
import { AVATAR_SLOTS, createAvatarRig } from "./createAvatar";
import { poseFor } from "./animation";

const base = { skin: "#f1c27d", shirt: "#22d3ee" };

it("Seragam Harian mempertahankan soket kosmetik dan gerak sendi avatar dasar", () => {
  const classic = createAvatarRig(base);
  const daily = createAvatarRig(base, "daily-uniform");
  for (const slot of AVATAR_SLOTS) {
    expect(daily.slots[slot].parent?.name).toBe(classic.slots[slot].parent?.name);
    expect(daily.slots[slot].getWorldPosition(new THREE.Vector3()).toArray()).toEqual(
      classic.slots[slot].getWorldPosition(new THREE.Vector3()).toArray(),
    );
  }
  const bounds = new THREE.Box3().setFromObject(daily.object);
  expect(bounds.min.y).toBeCloseTo(0);
  expect(bounds.max.y).toBeLessThan(3.13);
  for (const state of ["walk", "run", "jump", "interact"] as const) {
    const pose = poseFor(state, 0.25);
    classic.applyPose(pose);
    daily.applyPose(pose);
    for (const slot of AVATAR_SLOTS) {
      expect(daily.slots[slot].getWorldPosition(new THREE.Vector3()).toArray()).toEqual(
        classic.slots[slot].getWorldPosition(new THREE.Vector3()).toArray(),
      );
    }
  }
  classic.dispose();
  daily.dispose();
});

it("gaya dan warna profil tetap berlaku serta sepatu dan kostum tidak menumpuk", () => {
  const daily = createAvatarRig(base, "daily-uniform");
  daily.setAppearance({
    ...base,
    style: "female",
    look: { shoes: "shoes_free", costume: "costume_free" },
  });
  expect(daily.object.getObjectByName("daily-long-hair")?.visible).toBe(true);
  expect(daily.object.getObjectByName("daily-backpack")?.visible).toBe(false);
  expect(daily.object.getObjectByName("daily-shoe")?.visible).toBe(false);
  expect(daily.slots.shoeL.children.length).toBeGreaterThan(0);

  daily.setAppearance({ skin: "#cc9966", shirt: "#e83070" });
  expect(daily.object.getObjectByName("daily-long-hair")?.visible).toBe(false);
  expect(daily.object.getObjectByName("daily-backpack")?.visible).toBe(true);
  expect(daily.object.getObjectByName("daily-shoe")?.visible).toBe(true);
  expect(daily.slots.shoeL.children.length).toBe(0);
  const colors: string[] = [];
  daily.object.traverseVisible((object) => {
    if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshLambertMaterial)
      colors.push(object.material.color.getHexString());
  });
  expect(colors).toContain("cc9966");
  expect(colors).toContain("e83070");
  daily.dispose();
});
