import type { Mesh } from "three";
import type { AvatarAppearance, AvatarRig } from "../../avatar/createAvatar";
import { kit, ink, ivory, gold, amber, copper } from "./kit";

// Atribut lokal area kerja, tanpa mengubah konfigurasi atau inventaris pemain.
export function workwear(rig: AvatarRig, appearance: AvatarAppearance) {
  const hair = kit(),
    bag = kit();
  hair.box(0, 0.47, -0.468, 0.947, 0.65, 0.105, "#532e21");
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.201;
    hair.box(x, 0.93, -0.016, 0.206, 0.24 + (Math.abs(i) % 2) * 0.12, 0.975, "#5e3623");
    hair.box(x, 0.23 + ((i * i) % 3) * 0.048, -0.474, 0.203, 0.26, 0.08, "#49291d");
  }
  hair.box(-0.2, 1.067, 0.16, 0.42, 0.17, 0.58, "#704126");
  for (const s of [-1, 1]) hair.box(s * 0.461, 0.57, -0.19, 0.088, 0.46, 0.63, "#512e1f");
  const cut = hair.finish(rig.slots.head.parent!, "work-hair");
  bag.box(0, 1.52, -0.386, 0.79, 0.91, 0.32, copper);
  bag.box(0, 1.52, -0.5, 0.735, 0.85, 0.22, amber);
  bag.box(0, 1.79, -0.612, 0.76, 0.26, 0.09, gold);
  bag.box(0, 1.38, -0.645, 0.61, 0.36, 0.115, "#e66919");
  bag.box(0, 1.47, -0.714, 0.17, 0.15, 0.04, ivory);
  for (const s of [-1, 1]) {
    bag.box(0.39 * s, 1.89, -0.05, 0.142, 0.482, 0.72, ink);
    bag.box(0.39 * s, 1.86, -0.422, 0.139, 0.41, 0.075, gold);
  }
  const pack = bag.finish(rig.slots.body.parent!, "tool-pack");
  const sleeves: Mesh[] = [],
    shoes: Mesh[] = [];
  for (const side of ["L", "R"] as const) {
    const arm = kit(),
      foot = kit();
    arm.box(0, -0.183, 0, 0.386, 0.45, 0.405, ivory);
    arm.box(0, -0.409, 0, 0.396, 0.116, 0.413, ink);
    arm.box(0, -0.805, 0, 0.368, 0.11, 0.369, "#77472b");
    sleeves.push(arm.finish(rig.object.getObjectByName("arm" + side)!, "work-sleeve"));
    foot.box(0, -0.886, 0.046, 0.45, 0.21, 0.57, ivory);
    foot.box(0, -0.79, 0.021, 0.445, 0.125, 0.515, ink);
    foot.box(0, -0.847, -0.242, 0.31, 0.071, 0.03, amber);
    shoes.push(foot.finish(rig.slots[side === "L" ? "shoeL" : "shoeR"].parent!, "work-shoe"));
  }
  function update({ look = {} }: AvatarAppearance) {
    cut.visible = !look.head && !look.costume;
    pack.visible = !look.body && !look.armor && !look.costume;
    for (const item of sleeves) item.visible = pack.visible;
    for (const item of shoes) item.visible = !look.shoes && !look.costume;
  }
  update(appearance);
  return update;
}
