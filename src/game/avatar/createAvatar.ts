import { catalog } from "@/marketplace/catalog";
import { decorate } from "@/marketplace/models";
import type { Look } from "@/marketplace/catalog";
import * as THREE from "three";
import { attachDailyUniform } from "./dailyUniform";
import type { Pose } from "./animation";

/** Titik pasang aksesori. Fase 13 (inventory) cukup menambahkan model ke slot yang sesuai. */
export type AvatarSlot =
  "head" | "body" | "armor" | "costume" | "weapon" | "effect" | "mount" | "shoeL" | "shoeR";
export const AVATAR_SLOTS: readonly AvatarSlot[] = [
  "head",
  "body",
  "armor",
  "costume",
  "weapon",
  "effect",
  "mount",
  "shoeL",
  "shoeR",
];

export interface AvatarAppearance {
  look?: Look;
  style?: "male" | "female";
  skin: string;
  shirt: string;
}

export interface AvatarRig {
  object: THREE.Group;
  slots: Record<AvatarSlot, THREE.Object3D>;
  setAppearance: (a: AvatarAppearance) => void;
  applyPose: (p: Pose) => void;
  dispose: () => void;
}

const PANTS = "#243b8a";
const HAIR = "#3b2a1a";

/** Avatar voxel dasar (1 set pakaian gratis). Tinggi ±3,1 satuan, menghadap +z, titik asal di telapak kaki. */
export function createAvatarRig(
  appearance: AvatarAppearance,
  visual: "classic" | "daily-uniform" = "daily-uniform",
  onModelReady?: () => void,
): AvatarRig {
  const geos: THREE.BufferGeometry[] = [];
  const mats = {
    skin: new THREE.MeshLambertMaterial({ color: appearance.skin }),
    shirt: new THREE.MeshLambertMaterial({ color: appearance.shirt }),
    pants: new THREE.MeshLambertMaterial({ color: PANTS }),
    hair: new THREE.MeshLambertMaterial({ color: HAIR }),
    eye: new THREE.MeshBasicMaterial({ color: "#10131f" }),
  };
  const mesh = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const g = new THREE.BoxGeometry(w, h, d);
    geos.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    return o;
  };
  const pivot = (name: string, x: number, y: number, z = 0) => {
    const o = new THREE.Group();
    o.name = name;
    o.position.set(x, y, z);
    return o;
  };
  const marker = (name: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.name = `slot:${name}`;
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };

  const root = new THREE.Group();
  root.name = "avatar";
  const body = new THREE.Group();
  body.name = "body";
  root.add(body);

  const head = pivot("head", 0, 2.1);
  let longHair: THREE.Mesh | undefined;
  body.add(head);

  const armL = pivot("armL", -0.7, 2.0);
  const armR = pivot("armR", 0.7, 2.0);
  const legL = pivot("legL", -0.25, 1.0);
  const legR = pivot("legR", 0.25, 1.0);
  body.add(armL, armR, legL, legR);

  const uniform =
    visual === "daily-uniform"
      ? attachDailyUniform({ body, head, armL, armR, legL, legR }, appearance)
      : undefined;
  if (!uniform) {
    body.add(mesh(1, 1.1, 0.6, mats.shirt, 0, 1.55, 0));
    head.add(mesh(0.9, 0.9, 0.9, mats.skin, 0, 0.45, 0));
    head.add(mesh(0.96, 0.3, 0.96, mats.hair, 0, 0.85, 0));
    head.add(mesh(0.14, 0.14, 0.05, mats.eye, -0.2, 0.5, 0.46));
    head.add(mesh(0.14, 0.14, 0.05, mats.eye, 0.2, 0.5, 0.46));
    longHair = mesh(0.95, 0.95, 0.3, mats.hair, 0, 0.25, -0.43);
    longHair.visible = appearance.style === "female";
    head.add(longHair);
    armL.add(mesh(0.35, 1, 0.35, mats.skin, 0, -0.5, 0));
    armR.add(mesh(0.35, 1, 0.35, mats.skin, 0, -0.5, 0));
    legL.add(mesh(0.4, 1, 0.4, mats.pants, 0, -0.5, 0));
    legR.add(mesh(0.4, 1, 0.4, mats.pants, 0, -0.5, 0));
  }

  const slots: Record<AvatarSlot, THREE.Object3D> = {
    head: marker("head", head, 0, 0.9, 0),
    body: marker("body", body, 0, 1.55, 0),
    armor: marker("armor", body, 0, 1.55, 0),
    costume: marker("costume", root, 0, 0, 0),
    weapon: marker("weapon", armR, 0, -1, 0.15),
    effect: marker("effect", root, 0, 0.05, 0),
    mount: marker("mount", root, 0, 0, 0),
    shoeL: marker("shoeL", legL, 0, -1, 0),
    shoeR: marker("shoeR", legR, 0, -1, 0),
  };

  // Pertahankan seragam sampai pengganti GLB siap, termasuk ketika jaringan putus.
  function dress(a: AvatarAppearance) {
    const visible = { ...a.look };
    const loaded = (slot: keyof Look) => {
      visible[slot] = a.look?.[slot];
      uniform?.setAppearance({ ...a, look: visible });
      onModelReady?.();
    };
    for (const slot of ["costume", "body", "shoes"] as const) {
      const id = visible[slot];
      if (id && catalog.some((item) => item.id === id && item.model)) delete visible[slot];
    }
    uniform?.setAppearance({ ...a, look: visible });
    return decorate(slots, a.look ?? {}, loaded);
  }
  let cleanup = dress(appearance);
  return {
    object: root,
    slots,
    setAppearance: (a) => {
      cleanup();
      cleanup = dress(a);
      if (longHair) longHair.visible = a.style === "female";

      mats.skin.color.set(a.skin);
      mats.shirt.color.set(a.shirt);
    },
    applyPose: (p) => {
      body.position.y = p.bodyY;
      body.rotation.x = p.lean;
      head.rotation.x = -p.lean * 0.55;
      armL.rotation.set(p.armLX, 0, p.armLZ);
      armR.rotation.set(p.armRX, 0, p.armRZ);
      legL.rotation.x = p.legLX;
      legR.rotation.x = p.legRX;
    },
    dispose: () => {
      cleanup();
      uniform?.dispose();
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
