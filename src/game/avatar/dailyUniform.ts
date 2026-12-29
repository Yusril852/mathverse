import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { AvatarAppearance } from "./createAvatar";

interface Joints {
  body: T.Group;
  head: T.Group;
  armL: T.Group;
  armR: T.Group;
  legL: T.Group;
  legR: T.Group;
}

const colors = {
  ivory: "#f4eedf",
  collar: "#fffaef",
  seam: "#bcb9ae",
  orange: "#ee9a43",
  copper: "#a95029",
  ink: "#252e44",
  navy: "#364767",
  denim: "#415372",
  pocket: "#2c3a56",
  contrast: "#536787",
  hair: "#32201e",
  hairLight: "#533428",
  hairDark: "#271b1b",
  sole: "#e0dccd",
  leather: "#252b37",
  toe: "#424b58",
  rubber: "#20242e",
  pack: "#b34e38",
  packLight: "#d56c4b",
  packDark: "#783928",
  brass: "#ffc46b",
};

/** Tekstur kain kecil dan berulang. Pola tetap, tanpa aset eksternal atau Canvas. */
function weave() {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const warp = (x + 2 * y) % 4 === 0 ? -24 : 0;
      const fleck = ((x * 13) ^ (y * 23) ^ (x * y)) % 15;
      const index = (x + y * size) * 4;
      pixels.fill(236 + warp + fleck, index, index + 3);
      pixels[index + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.colorSpace = T.SRGBColorSpace;
  texture.magFilter = T.NearestFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

type XYZ = [number, number, number];
type Material = "cloth" | "solid" | "skin" | "accent";

export function attachDailyUniform(joints: Joints, appearance: AvatarAppearance) {
  const fabric = weave();
  const materials = {
    cloth: new T.MeshLambertMaterial({ vertexColors: true, map: fabric }),
    solid: new T.MeshLambertMaterial({ vertexColors: true }),
    skin: new T.MeshLambertMaterial({ vertexColors: true, color: appearance.skin }),
    accent: new T.MeshLambertMaterial({ vertexColors: true, color: appearance.shirt }),
  };
  const meshes: T.Mesh[] = [];

  // Satu mesh per material per bagian yang bergerak. Sendi tidak ikut digabung.
  function section(parent: T.Group, name: string) {
    const group = new T.Group();
    group.name = name;
    parent.add(group);
    const parts = new Map<Material, T.BufferGeometry[]>();
    function box(
      size: XYZ,
      center: XYZ,
      tint: string,
      {
        material = "solid",
        edge = 0,
        tilt = 0,
      }: {
        material?: Material;
        edge?: number;
        tilt?: number;
      } = {},
    ) {
      const source = edge ? new RoundedBoxGeometry(...size, 1, edge) : new T.BoxGeometry(...size);
      const geometry = source.index ? source.toNonIndexed() : source;
      if (geometry !== source) source.dispose();
      geometry.rotateZ(tilt).translate(...center);
      const position = geometry.getAttribute("position");
      const rgb = new T.Color(tint);
      const tints = new Float32Array(position.count * 3);
      for (let i = 0; i < position.count; i++) rgb.toArray(tints, i * 3);
      geometry.setAttribute("color", new T.BufferAttribute(tints, 3));
      const batch = parts.get(material) ?? [];
      batch.push(geometry);
      parts.set(material, batch);
    }
    const finish = () => {
      for (const [material, geometries] of parts) {
        const geometry = mergeGeometries(geometries);
        geometries.forEach((part) => part.dispose());
        if (!geometry) throw Error("Geometri Seragam Harian tidak kompatibel");
        const mesh = new T.Mesh(geometry, materials[material]);
        meshes.push(mesh);
        group.add(mesh);
      }
      parts.clear();
    };
    return { group, box, finish };
  }

  const face = section(joints.head, "daily-face");
  face.box([0.84, 0.78, 0.78], [0, 0.423, 0], "#ffffff", { material: "skin", edge: 0.045 });
  face.box([0.69, 0.18, 0.73], [0, 0.115, 0.023], "#ffffff", { material: "skin", edge: 0.036 });
  face.box([0.094, 0.094, 0.052], [0, 0.352, 0.408], "#e8c9aa", { material: "skin", edge: 0.012 });
  face.box([0.163, 0.027, 0.009], [0, 0.224, 0.397], "#894b41");
  face.box([0.101, 0.013, 0.01], [0.012, 0.207, 0.395], "#be7e65");
  for (const sign of [-1, 1]) {
    face.box([0.087, 0.176, 0.188], [sign * 0.44, 0.366, 0.011], "#eacfbf", {
      material: "skin",
      edge: 0.021,
    });
    face.box([0.016, 0.083, 0.091], [sign * 0.479, 0.36, 0.034], "#d6a08a", { material: "skin" });
    face.box([0.156, 0.136, 0.014], [sign * 0.182, 0.456, 0.395], "#fff9ed");
    face.box([0.079, 0.119, 0.013], [sign * 0.164, 0.451, 0.406], "#40302a");
    face.box([0.039, 0.092, 0.012], [sign * 0.155, 0.452, 0.415], "#231c24");
    face.box([0.026, 0.033, 0.01], [sign * 0.182, 0.48, 0.424], "#fffdf5");
    face.box([0.163, 0.035, 0.018], [sign * 0.182, 0.566, 0.399], colors.hairDark, {
      tilt: sign * -0.11,
    });
    face.box([0.097, 0.043, 0.013], [sign * 0.28, 0.329, 0.396], "#f1b5a6", { material: "skin" });
  }
  face.finish();

  const hair = section(joints.head, "daily-hair");
  hair.box([0.88, 0.225, 0.848], [0, 0.773, -0.015], colors.hair, { edge: 0.029 });
  hair.box([0.785, 0.113, 0.723], [-0.019, 0.897, -0.039], colors.hairLight, { edge: 0.023 });
  hair.box([0.83, 0.47, 0.136], [0, 0.57, -0.359], colors.hairDark, { edge: 0.018 });
  for (const sign of [-1, 1]) {
    hair.box([0.088, 0.329, 0.592], [sign * 0.404, 0.643, -0.105], colors.hair, { edge: 0.017 });
    hair.box([0.026, 0.155, 0.184], [sign * 0.446, 0.546, 0.129], colors.hairDark);
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.31 + i * 0.147;
    hair.box(
      [0.126, 0.035, 0.49 - i * 0.019],
      [x, 0.954, -0.021 - i * 0.016],
      i % 2 ? colors.hairLight : colors.hair,
    );
    hair.box(
      [0.144, 0.116 + i * 0.015, 0.102],
      [x, 0.711 - i * 0.016, 0.379],
      i % 2 ? colors.hair : colors.hairLight,
      { edge: 0.009 },
    );
    hair.box([0.105, 0.105 + i * 0.035, 0.02], [x, 0.44 - i * 0.011, -0.428], colors.hair);
  }
  hair.finish();
  const longHair = section(joints.head, "daily-long-hair");
  longHair.box([0.765, 0.44, 0.158], [0, 0.262, -0.366], colors.hair, { edge: 0.024 });
  for (const sign of [-1, 1]) {
    longHair.box([0.15, 0.57, 0.209], [sign * 0.341, 0.313, -0.316], colors.hairLight, {
      edge: 0.016,
    });
  }
  longHair.finish();

  const shirt = section(joints.body, "daily-shirt");
  shirt.box([0.962, 0.685, 0.557], [0, 1.705, 0], colors.ivory, { material: "cloth", edge: 0.035 });
  shirt.box([0.86, 0.37, 0.525], [0, 1.221, 0.002], colors.ivory, {
    material: "cloth",
    edge: 0.022,
  });
  shirt.box([0.884, 0.103, 0.55], [0, 1.058, 0.003], colors.ink, { edge: 0.011 });
  shirt.box([0.107, 0.089, 0.026], [0, 1.061, 0.286], colors.brass);
  shirt.box([0.059, 0.044, 0.014], [0, 1.061, 0.306], colors.ink);
  shirt.box([0.744, 0.625, 0.061], [0, 1.523, 0.271], colors.orange, {
    material: "cloth",
    edge: 0.014,
  });
  shirt.box([0.672, 0.03, 0.069], [0, 1.239, 0.273], colors.copper);
  shirt.box([0.032, 0.582, 0.025], [0, 1.515, 0.312], colors.copper);
  shirt.box([0.05, 0.09, 0.03], [0.013, 1.74, 0.325], colors.brass);
  shirt.box([0.253, 0.165, 0.018], [0, 1.979, 0.294], colors.ink, { edge: 0.01 });
  shirt.box([0.112, 0.125, 0.021], [0, 1.897, 0.311], "#d6d6d6", {
    material: "accent",
    edge: 0.009,
  });
  for (const sign of [-1, 1]) {
    shirt.box([0.255, 0.122, 0.057], [sign * 0.146, 1.968, 0.253], colors.collar, {
      material: "cloth",
      tilt: sign * 0.34,
      edge: 0.012,
    });
    for (let i = 0; i < 2; i++) {
      shirt.box([0.28, 0.063, 0.02], [sign * 0.185, 1.387 + i * 0.213, 0.307], colors.collar, {
        material: "cloth",
      });
    }
    shirt.box([0.11, 0.065, 0.027], [sign * 0.357, 1.949, 0.286], colors.copper);
    shirt.box([0.205, 0.036, 0.025], [sign * 0.177, 1.96, -0.286], colors.seam);
  }
  // Emblem koordinat kecil di saku dada.
  shirt.box([0.132, 0.124, 0.026], [0.207, 1.679, 0.317], colors.copper, { edge: 0.009 });
  shirt.box([0.08, 0.025, 0.012], [0.207, 1.68, 0.337], colors.collar);
  shirt.box([0.025, 0.08, 0.012], [0.207, 1.68, 0.337], colors.collar);
  shirt.finish();

  const pack = section(joints.body, "daily-backpack");
  pack.box([0.703, 0.687, 0.269], [0, 1.542, -0.376], colors.packDark, {
    material: "cloth",
    edge: 0.037,
  });
  pack.box([0.669, 0.61, 0.103], [0, 1.55, -0.536], colors.pack, {
    material: "cloth",
    edge: 0.024,
  });
  pack.box([0.627, 0.149, 0.133], [0, 1.844, -0.482], colors.packLight, {
    material: "cloth",
    edge: 0.024,
  });
  pack.box([0.537, 0.288, 0.082], [0, 1.42, -0.599], colors.packLight, {
    material: "cloth",
    edge: 0.021,
  });
  pack.box([0.446, 0.021, 0.02], [0, 1.495, -0.646], colors.packDark);
  pack.box([0.045, 0.048, 0.022], [0.15, 1.477, -0.656], colors.brass);
  pack.box([0.156, 0.067, 0.012], [-0.105, 1.318, -0.648], colors.packDark);
  pack.box([0.112, 0.038, 0.017], [-0.105, 1.318, -0.654], colors.ivory);
  pack.box([0.241, 0.04, 0.095], [0, 1.99, -0.366], colors.packDark);
  for (const sign of [-1, 1]) {
    pack.box([0.065, 0.105, 0.092], [sign * 0.101, 1.955, -0.366], colors.packDark);
    pack.box([0.057, 0.447, 0.133], [sign * 0.347, 1.521, -0.454], colors.packLight, {
      material: "cloth",
      edge: 0.009,
    });
  }
  pack.finish();

  for (const [joint, sign] of [
    [joints.armL, -1],
    [joints.armR, 1],
  ] as const) {
    const arm = section(joint, "daily-sleeve-hand");
    arm.box([0.352, 0.453, 0.38], [-sign * 0.018, -0.176, 0], colors.ivory, {
      material: "cloth",
      edge: 0.025,
    });
    arm.box([0.361, 0.052, 0.395], [-sign * 0.017, -0.392, 0], colors.seam, {
      material: "cloth",
      edge: 0.012,
    });
    arm.box([0.375, 0.039, 0.395], [-sign * 0.018, 0.035, 0.003], colors.collar, { edge: 0.009 });
    arm.box([0.353, 0.044, 0.376], [-sign * 0.018, 0.067, 0.007], colors.orange, {
      material: "cloth",
      edge: 0.009,
    });
    arm.box([0.174, 0.025, 0.21], [-sign * 0.017, 0.09, 0.046], "#dedede", { material: "accent" });
    arm.box([0.263, 0.403, 0.271], [-sign * 0.023, -0.604, 0.003], "#ffffff", {
      material: "skin",
      edge: 0.024,
    });
    arm.box([0.28, 0.228, 0.262], [-sign * 0.015, -0.882, 0.009], "#eadcd2", {
      material: "skin",
      edge: 0.024,
    });
    arm.box([0.082, 0.148, 0.124], [-sign * 0.157, -0.866, 0.065], "#ffffff", {
      material: "skin",
      edge: 0.012,
    });
    for (const finger of [-0.062, 0.012, 0.085]) {
      arm.box([0.011, 0.072, 0.012], [finger, -0.953, 0.141], "#c09b8f", { material: "skin" });
    }
    arm.finish();
  }

  const shoes = [joints.legL, joints.legR].map((joint, index) => {
    const sign = index ? 1 : -1;
    const pants = section(joint, "daily-pants");
    pants.box([0.428, 0.828, 0.426], [-sign * 0.012, -0.409, 0], colors.navy, {
      material: "cloth",
      edge: 0.026,
    });
    pants.box([0.021, 0.691, 0.09], [sign * 0.199, -0.408, -0.041], colors.pocket, {
      material: "cloth",
    });
    pants.box([0.045, 0.595, 0.012], [-sign * 0.05, -0.432, 0.213], colors.denim, {
      material: "cloth",
    });
    pants.box([0.233, 0.179, 0.018], [-sign * 0.016, -0.151, -0.214], colors.pocket, {
      material: "cloth",
      edge: 0.006,
    });
    pants.box([0.209, 0.019, 0.02], [-sign * 0.016, -0.099, -0.222], colors.contrast);
    pants.box([0.399, 0.073, 0.412], [-sign * 0.012, -0.797, 0.003], colors.pocket, {
      material: "cloth",
    });
    pants.finish();

    const shoe = section(joint, "daily-shoe");
    shoe.box([0.44, 0.042, 0.546], [0, -0.979, 0.067], colors.rubber, { edge: 0.011 });
    shoe.box([0.439, 0.041, 0.541], [0, -0.94, 0.067], colors.sole, { edge: 0.009 });
    shoe.box([0.423, 0.111, 0.518], [0, -0.884, 0.071], colors.leather, { edge: 0.024 });
    shoe.box([0.386, 0.131, 0.342], [0, -0.812, -0.014], colors.leather, { edge: 0.023 });
    shoe.box([0.357, 0.032, 0.155], [0, -0.83, 0.233], colors.toe, { edge: 0.009 });
    shoe.box([0.139, 0.06, 0.019], [0, -0.842, -0.198], colors.toe);
    for (let stripe = 0; stripe < 2; stripe++) {
      shoe.box(
        [0.215, 0.014, 0.021],
        [0, -0.794 - stripe * 0.02, 0.113 + stripe * 0.045],
        colors.sole,
      );
    }
    shoe.finish();
    return shoe.group;
  });

  function setAppearance(a: AvatarAppearance) {
    materials.skin.color.set(a.skin);
    materials.accent.color.set(a.shirt);
    longHair.group.visible = a.style === "female";
    // Kosmetik badan dan sepatu tetap menggunakan soket aslinya.
    pack.group.visible = !a.look?.costume && !a.look?.body;
    shirt.group.visible = !a.look?.costume && !a.look?.body;
    shoes.forEach((shoe) => {
      shoe.visible = !a.look?.shoes;
    });
  }
  setAppearance(appearance);

  return {
    setAppearance,
    dispose() {
      meshes.forEach((mesh) => mesh.geometry.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      fabric.dispose();
    },
  };
}
