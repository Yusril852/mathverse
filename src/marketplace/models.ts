import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as T from "three";
import type { AvatarRig, AvatarSlot } from "@/game/avatar/createAvatar";
import { catalog, type Look } from "./catalog";
export function decorate(
  slots: AvatarRig["slots"],
  look: Look,
  onReady?: (slot: keyof Look) => void,
) {
  const geo = new T.BoxGeometry();
  const materials = new Map<string, T.MeshLambertMaterial>();
  const parts: T.Mesh[] = [];
  let disposed = false;
  const loaded: T.Object3D[] = [];
  for (const { slot, id, rare, model } of catalog) {
    if (look[slot] !== id) continue;
    if (model) {
      const holder = new T.Group();
      const parent = slot === "shoes" ? slots.costume : slots[slot];
      parent.add(holder);
      loaded.push(holder);
      new GLTFLoader().load(
        model,
        (gltf) => {
          if (disposed) {
            disposeModel(gltf.scene);
            return;
          }
          if (slot === "shoes") {
            const left = gltf.scene.getObjectByName("shoe_left");
            const right = gltf.scene.getObjectByName("shoe_right");
            if (left && right) {
              for (const [shoe, target] of [
                [left, slots.shoeL],
                [right, slots.shoeR],
              ] as const) {
                shoe.removeFromParent();
                shoe.position.x = 0;
                shoe.scale.multiplyScalar(1.8);
                target.add(shoe);
                loaded.push(shoe);
              }
              holder.add(gltf.scene);
              onReady?.(slot);
              return;
            }
          }
          gltf.scene.scale.setScalar(1.8);
          if (slot === "costume") gltf.scene.position.y = 1.55;
          holder.add(gltf.scene);
          onReady?.(slot);
        },
        undefined,
        (error) => console.error("Gagal memuat model avatar:", model, error),
      );
      continue;
    }
    const main = rare ? "#ad68ff" : "#0085a5",
      trim = rare ? "#ffcb46" : "#76ffdf";
    function block(
      key: AvatarSlot,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      color = main,
      angle = 0,
    ) {
      let mat = materials.get(color);
      if (!mat) {
        mat = new T.MeshLambertMaterial({ color });
        materials.set(color, mat);
      }
      const obj = new T.Mesh(geo, mat);
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.rotation.z = angle;
      slots[key].add(obj);
      parts.push(obj);
    }
    switch (slot) {
      case "head":
        block(slot, 1.04, 0.16, 1.04, 0, 0.07, 0);
        for (let i = -1; i <= 1; i++)
          block(
            slot,
            0.14,
            rare ? 0.34 : 0.12,
            0.12,
            i * 0.36,
            0.17,
            0.49,
            trim,
            rare ? 0 : Math.PI / 4,
          );
        break;
      case "body":
        block(slot, 1.04, 1.12, 0.66, 0, 0, 0);
        block(slot, 0.11, 1.22, 0.69, 0, 0, 0, trim, -0.68);
        break;
      case "armor":
        block(slot, 0.94, 0.63, 0.78, 0, 0.12, 0);
        block(slot, 0.36, 0.36, 0.1, 0, 0.12, 0.4, trim, Math.PI / 4);
        break;
      case "costume":
        block(slot, 1.05, 1.13, 0.69, 0, 1.55, 0);
        block(slot, 1.35, 1.73, 0.13, 0, 1.18, -0.43);
        block(slot, 1.37, 0.13, 0.16, 0, 0.34, -0.43, trim);
        block(slot, 1.07, 0.16, 0.73, 0, 1.24, 0, trim);
        break;
      case "weapon":
        block(slot, 0.09, 1.35, 0.09, 0.29, 0.23, 0.15);
        block(slot, 0.34, 0.34, 0.18, 0.29, 0.94, 0.15, trim, Math.PI / 4);
        if (rare) block(slot, 0.34, 0.34, 0.2, 0.29, 0.94, 0.15);
        break;
      case "effect":
        for (let i = 0; i < 10; i++)
          block(
            slot,
            0.105,
            0.105,
            0.105,
            1.28 * Math.sin(i * 0.628),
            0.36 + i * 0.23,
            1.28 * Math.cos(i * 0.628),
            i % 2 ? trim : main,
            0.78,
          );
        break;
      case "mount":
        block(slot, 1.54, 0.12, 1.24, 0, -0.018, 0);
        for (const x of [-0.76, 0.76])
          block(slot, 0.15, rare ? 0.28 : 0.17, 1.28, x, 0.04, 0, trim);
        break;
      case "shoes":
        for (const key of ["shoeL", "shoeR"] as const) {
          block(key, 0.46, rare ? 0.48 : 0.28, 0.58, 0, rare ? 0.26 : 0.17, 0.06);
          block(key, 0.47, 0.09, 0.6, 0, 0.06, 0.06, trim);
        }
    }
  }
  return () => {
    disposed = true;
    loaded.forEach((p) => {
      disposeModel(p);
      p.removeFromParent();
    });
    parts.forEach((p) => p.removeFromParent());
    geo.dispose();
    materials.forEach((m) => m.dispose());
  };
}

function disposeModel(root: T.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof T.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof T.Texture) value.dispose();
      }
      material.dispose();
    }
  });
}
