import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildGuardianOrb, ORB } from "./orb";

const PLAYER_HEIGHT = 3.1;
const run = (orb: ReturnType<typeof buildGuardianOrb>, px: number, pz: number, secs = 6) => {
  for (let i = 0; i < secs * 10; i++) orb.update(0.1, i * 0.1, px, pz);
};
const hoverOf = (orb: ReturnType<typeof buildGuardianOrb>) =>
  orb.object.children[0]?.position.y ?? 0;
const drawables = (o: THREE.Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if ((c instanceof THREE.Mesh || c instanceof THREE.Sprite) && c.visible) n++;
  });
  return n;
};

describe("orb Math Guardian", () => {
  it("melayang di atas kepala pemain, turun saat didekati, naik lagi saat menjauh", () => {
    const orb = buildGuardianOrb(0, 0);
    run(orb, 30, 0);
    expect(hoverOf(orb)).toBeGreaterThan(PLAYER_HEIGHT);
    run(orb, 2, 0);
    expect(hoverOf(orb)).toBeLessThan(ORB.hover - 0.5);
    run(orb, 30, 0);
    expect(hoverOf(orb)).toBeGreaterThan(PLAYER_HEIGHT);
  });

  it("menoleh ke pemain saat didekati", () => {
    const orb = buildGuardianOrb(0, 0);
    run(orb, 3, 0);
    const body = (orb.object.children[0] as THREE.Group).children[0] as THREE.Mesh;
    expect(body.rotation.y).toBeCloseTo(Math.PI / 2, 1);
  });

  it("ringan: lima draw call di q=low, enam di medium/high", () => {
    const orb = buildGuardianOrb(0, 0);
    orb.setQuality("medium");
    expect(drawables(orb.object)).toBe(6);
    orb.setQuality("low");
    expect(drawables(orb.object)).toBe(5);
    orb.setQuality("high");
    expect(drawables(orb.object)).toBe(6);
  });

  it("ikon meredup setelah disapa", () => {
    const orb = buildGuardianOrb(0, 0);
    const icon = (orb.object.children[0] as THREE.Group).children.filter(
      (c): c is THREE.Sprite => c instanceof THREE.Sprite,
    )[1] as THREE.Sprite;
    run(orb, 30, 0);
    expect(icon.material.opacity).toBeGreaterThan(0.9);
    orb.greet();
    run(orb, 30, 0);
    expect(icon.material.opacity).toBeLessThan(0.4);
  });
});
