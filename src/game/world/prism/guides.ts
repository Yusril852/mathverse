import * as T from "three";
import { kit, gold, ivory } from "../forge/kit";
export function guide(scene: T.Object3D, name: string, x: number, z: number) {
  const root = new T.Group();
  root.name = name;
  root.position.set(x, 0, z);
  scene.add(root);
  const mage = name === "Arka",
    elf = name === "Skala";
  const coat = mage ? "#7937c9" : elf ? "#118c99" : "#4b57bc",
    hair = mage ? "#43254d" : elf ? "#f6c56e" : "#a33f25",
    skin = mage ? "#ca845d" : elf ? "#ffd6b2" : "#df9b6a";
  const b = kit(),
    { box } = b;
  box(0, 1.33, 0, 0.85, 1.13, 0.56, coat);
  box(0, 2.27, 0, 0.93, 0.91, 0.83, skin);
  box(0, 2.78, 0, 1.04, 0.28, 0.96, hair);
  box(0, 2.3, -0.38, 1.02, 1.1, 0.29, hair);
  box(0, 1.22, 0, 0.93, 0.14, 0.63, gold);
  for (const s of [-1, 1]) {
    box(s * 0.22, 0.49, 0, 0.39, 0.98, 0.4, "#483258");
    box(s * 0.22, 0.17, 0.05, 0.41, 0.34, 0.59, "#614037");
    box(s * 0.56, 1.59, 0, 0.31, 0.54, 0.51, mage ? ivory : coat, s * 0.22);
    box(s * 0.61, 1.23, 0.12, 0.26, 0.39, 0.39, skin);
    box(s * 0.46, 2.45, 0, 0.19, 0.46, 0.93, hair);
    box(s * 0.21, 2.3, 0.426, 0.167, 0.16, 0.025, ivory);
    box(s * 0.19, 2.3, 0.446, 0.083, 0.127, 0.026, "#342542");
    box(s * 0.21, 2.34, 0.462, 0.026, 0.034, 0.011, ivory);
    box(s * 0.22, 0.058, 0.05, 0.429, 0.066, 0.609, "#312943");
    if (elf) {
      box(s * 0.59, 2.33, 0, 0.41, 0.17, 0.16, skin, s * 0.5);
      for (const d of [-1, 1]) {
        box(s * 0.21, 2.3 + d * 0.13, 0.466, 0.34, 0.044, 0.04, "#55436a");
        box(s * 0.21 + d * 0.15, 2.3, 0.466, 0.04, 0.28, 0.04, "#55436a");
      }
    } else if (mage) box(s * 0.22, 2.47, 0.46, 0.22, 0.06, 0.06, hair, s * 0.2);
    else box(s * 0.29, 2.15, 0.44, 0.11, 0.05, 0.03, "#ac5637");
  }
  for (const side of [-1, 1]) {
    b.disc(side * 0.56, 1.58, 0.29, 0.16, 0.08, gold, 8);
    box(side * 0.59, 1.16, 0.13, 0.33, 0.13, 0.46, gold);
    box(side * 0.22, 0.62, 0.23, 0.29, 0.15, 0.08, ivory);
  }
  box(0, 2.17, 0.426, 0.113, 0.128, 0.072, skin);
  box(0, 2.05, 0.425, 0.171, 0.034, 0.028, "#8b5248");
  box(0, 2.919, -0.09, 0.76, 0.086, 0.73, hair);
  box(0, 1.64, -0.3, 0.64, 0.053, 0.06, gold);
  box(0, 1.47, 0.31, 0.2, 0.3, 0.08, mage ? "#e09fff" : elf ? "#7cf1ed" : "#ffcd75");
  if (mage) {
    box(0, 0.68, -0.04, 1.1, 0.84, 0.78, coat);
    box(0, 0.31, -0.04, 1.13, 0.1, 0.79, gold);
    box(0, 2.69, 0.5, 1, 0.12, 0.08, gold);
    box(0, 2.72, 0.56, 0.21, 0.21, 0.08, "#d764ff", Math.PI / 4);
    box(0.76, 1.35, 0.36, 0.1, 2.7, 0.1, gold);
    b.ring(0.76, 2.68, 0.36, 0.39, 0.08, gold);
  } else if (elf) {
    root.scale.setScalar(1.13);
    box(-0.3, 1, -0.22, 0.53, 1.4, 0.44, ivory);
    box(-0.58, 1.39, 0.44, 0.64, 0.1, 0.5, ivory);
    box(-0.58, 1.67, 0.44, 0.32, 0.5, 0.32, coat);
  } else {
    box(0, 1.83, 0, 1, 0.24, 0.72, "#ff6235");
    box(0.29, 1.45, 0.36, 0.35, 0.67, 0.12, "#ff6235", -0.32);
    box(0, 1.49, -0.48, 1.37, 0.37, 0.35, gold);
    box(0.47, 2.19, -0.6, 0.46, 0.58, 0.45, hair);
  }
  b.finish(root, name + "-coat");
  const tool = kit();
  if (mage) tool.box(0.15, 0, 0, 0.31, 0.05, 0.05, ivory);
  else {
    tool.beam(0, 0.35, 0.24, -0.26, 0, 0.07, gold);
    tool.beam(0, 0.35, -0.24, -0.26, 0, 0.07, gold);
    if (!elf) tool.box(0, -0.26, 0, 0.55, 0.07, 0.07, ivory);
  }
  const hand = tool.finish(root, name + "-tool", mage ? 0.76 : 0.63, mage ? 2.68 : 1.49, 0.55);
  return {
    root,
    update(t: number, px: number, pz: number, active: boolean) {
      root.rotation.y = Math.atan2(px - x, Math.max(3, pz - z)) * 0.65;
      hand.rotation.z = mage ? Math.sin(t * 2) + 1 : 0;
      if (elf) hand.scale.x = 1 + 0.31 * Math.sin(t * 2);
      if (!mage && !elf) root.position.y = 0.09 * (1 + Math.sin(t * 3));
      root.rotation.x = active ? 0.11 : 0;
    },
  };
}
