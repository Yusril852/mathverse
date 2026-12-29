import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { QualityLevel } from "@/config/quality";
import {
  blendPose,
  NEUTRAL_POSE,
  poseFor,
  type AnimState,
  type Pose,
} from "@/game/avatar/animation";
import { REMOTE, RemoteRoster } from "./remote";
import type { PresenceState } from "./presence";

export interface RemoteProfile {
  name: string;
  skin?: string;
  shirt?: string;
}

const DEFAULT_LOOK = { skin: "#e0b48a", shirt: "#2fbf9f" };
const PANTS = "#243b8a";
const HAIR = "#3b2a1a";
const EYE = "#10131f";
const STRIDE_REF_SPEED = 5;
const CAPACITY = REMOTE.maxVisible.high;

interface Slot {
  pose: Pose;
  t: number;
  anim: AnimState;
  x: number;
  z: number;
  speed: number;
  needsProfile: boolean;
  profile?: RemoteProfile;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y, z);

function colored(geo: THREE.BufferGeometry, color: string): THREE.BufferGeometry {
  const g = geo.toNonIndexed();
  geo.dispose();
  const c = new THREE.Color(color);
  const arr = new Float32Array(g.getAttribute("position").count * 3);
  for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g;
}

/**
 * Pemain lain: semua avatar digambar dengan InstancedMesh (lima draw call tetap berapa pun jumlahnya,
 * ditambah bayangan dan paling banyak beberapa label nama). Versi ringan Seragam Harian mempertahankan warna profil yang sudah dibagikan.
 */
export class RemoteCrowd {
  readonly object = new THREE.Group();
  private readonly roster = new RemoteRoster();
  private readonly slots = new Map<string, Slot>();
  private readonly torso: THREE.InstancedMesh;
  private readonly head: THREE.InstancedMesh;
  private readonly hair: THREE.InstancedMesh;
  private readonly arms: THREE.InstancedMesh;
  private readonly legs: THREE.InstancedMesh;
  private readonly shadow: THREE.InstancedMesh;
  private readonly labels: THREE.Sprite[] = [];
  private readonly labelTextures = new Map<string, THREE.Texture>();
  private readonly colorKey: string[] = [];
  private quality: QualityLevel = "medium";
  private sincePrune = 0;

  // Peralatan hitung yang dipakai ulang tiap frame.
  private readonly base = new THREE.Matrix4();
  private readonly local = new THREE.Matrix4();
  private readonly out = new THREE.Matrix4();
  private readonly qa = new THREE.Quaternion();
  private readonly qb = new THREE.Quaternion();
  private readonly euler = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly yAxis = new THREE.Vector3(0, 1, 0);
  private readonly xAxis = new THREE.Vector3(1, 0, 0);
  private readonly color = new THREE.Color();

  constructor(private readonly onNeedProfile: (uid: string) => void = () => undefined) {
    const lambert = (extra: THREE.MeshLambertMaterialParameters = {}) =>
      new THREE.MeshLambertMaterial(extra);
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material, n = CAPACITY) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.count = 0;
      m.frustumCulled = false;
      // Semua instance diawali putih (nilai awal buffer warna adalah hitam).
      for (let i = 0; i < n; i++) m.setColorAt(i, this.color.set("#ffffff"));
      this.object.add(m);
      return m;
    };
    const detail = (parts: THREE.BufferGeometry[]) => {
      const geometry = mergeGeometries(parts)!;
      parts.forEach((part) => part.dispose());
      return geometry;
    };
    const part = (tint: string, w: number, h: number, d: number, x: number, y: number, z: number) =>
      colored(box(w, h, d, x, y, z), tint);
    const cloth = "#e8d8c4";
    this.torso = make(
      detail([
        part("#ffffff", 0.94, 1.04, 0.54, 0, 1.52, 0),
        part(cloth, 0.86, 0.14, 0.58, 0, 1.91, 0.015),
        part(cloth, 0.78, 0.065, 0.065, 0, 1.53, 0.28),
        part(cloth, 0.78, 0.065, 0.065, 0, 1.32, 0.28),
        part("#a05b48", 0.67, 0.65, 0.21, 0, 1.53, -0.35),
        part("#d59f78", 0.52, 0.035, 0.025, 0, 1.57, -0.462),
      ]),
      lambert({ vertexColors: true }),
    );
    this.head = make(
      detail([
        part("#ffffff", 0.82, 0.79, 0.75, 0, 0.44, 0),
        part("#e1b6aa", 0.65, 0.15, 0.69, 0, 0.17, 0.01),
        part("#edc1b1", 0.105, 0.14, 0.073, 0, 0.38, 0.394),
        ...[-1, 1].map((side) => part("#e8c7af", 0.087, 0.175, 0.16, side * 0.43, 0.39, 0)),
      ]),
      lambert({ vertexColors: true }),
    );
    this.hair = make(
      detail([
        part(HAIR, 0.91, 0.21, 0.85, 0, 0.825, -0.005),
        part(HAIR, 0.89, 0.34, 0.17, 0, 0.61, -0.353),
        part("#533428", 0.62, 0.06, 0.63, -0.06, 0.942, -0.04),
        part("#934e42", 0.16, 0.026, 0.015, 0, 0.273, 0.382),
        ...[-1, 1].flatMap((side) => [
          part("#fff3de", 0.15, 0.13, 0.021, side * 0.174, 0.46, 0.38),
          part(EYE, 0.069, 0.105, 0.023, side * 0.162, 0.46, 0.394),
          part(HAIR, 0.165, 0.033, 0.02, side * 0.17, 0.56, 0.382),
        ]),
      ]),
      lambert({ vertexColors: true }),
    );
    this.arms = make(
      detail([
        part(cloth, 0.34, 0.42, 0.35, 0, -0.16, 0),
        part("#d7c1b1", 0.345, 0.055, 0.355, 0, -0.371, 0),
        part("#ffffff", 0.25, 0.4, 0.25, 0, -0.588, 0),
        part("#e9cbbb", 0.27, 0.22, 0.26, 0, -0.88, 0.011),
      ]),
      lambert({ vertexColors: true }),
      CAPACITY * 2,
    );
    this.legs = make(
      detail([
        part(PANTS, 0.396, 0.79, 0.41, 0, -0.396, 0),
        part("#242936", 0.42, 0.175, 0.58, 0, -0.88, 0.074),
        part("#ddd8cb", 0.427, 0.048, 0.59, 0, -0.976, 0.074),
      ]),
      lambert({ vertexColors: true }),
      CAPACITY * 2,
    );
    this.shadow = make(
      new THREE.CircleGeometry(0.75, 14).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: "#000000",
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      }),
    );
    for (let i = 0; i < Math.max(...Object.values(REMOTE.maxLabels)); i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true }));
      s.scale.set(2.6, 0.65, 1);
      s.visible = false;
      this.labels.push(s);
      this.object.add(s);
    }
  }

  setQuality(q: QualityLevel): void {
    this.quality = q;
  }

  get size(): number {
    return this.roster.size;
  }

  upsert(uid: string, state: PresenceState, nowMs: number): void {
    this.roster.upsert(uid, state, nowMs);
  }

  remove(uid: string): void {
    this.roster.remove(uid);
    this.slots.delete(uid);
  }

  clear(): void {
    this.roster.clear();
    this.slots.clear();
  }

  setProfile(uid: string, profile: RemoteProfile): void {
    const s = this.slots.get(uid);
    if (s) s.profile = profile;
    else this.slots.set(uid, this.newSlot(profile));
  }

  private newSlot(profile?: RemoteProfile): Slot {
    return {
      pose: { ...NEUTRAL_POSE },
      t: 0,
      anim: "idle",
      x: Number.NaN,
      z: Number.NaN,
      speed: 0,
      needsProfile: !profile,
      profile,
    };
  }

  update(dt: number, nowMs: number, px: number, pz: number): void {
    this.sincePrune += dt;
    if (this.sincePrune > 5) {
      this.sincePrune = 0;
      this.roster.prune(nowMs).forEach((uid) => this.slots.delete(uid));
    }
    const views = this.roster.visible(px, pz, nowMs, REMOTE.maxVisible[this.quality]);
    let colorsChanged = false;

    views.forEach((view, i) => {
      let slot = this.slots.get(view.uid);
      if (!slot) {
        slot = this.newSlot();
        this.slots.set(view.uid, slot);
      }
      if (slot.needsProfile) {
        slot.needsProfile = false;
        this.onNeedProfile(view.uid);
      }
      const st = view.state;
      this.animate(slot, st, dt);

      const { pose } = slot;
      this.qa.setFromAxisAngle(this.yAxis, st.rotY);
      this.qb.setFromAxisAngle(this.xAxis, pose.lean);
      this.qa.multiply(this.qb);
      this.base.compose(this.v.set(st.x, st.y + pose.bodyY, st.z), this.qa, this.one);
      this.torso.setMatrixAt(i, this.base);
      this.place(this.head, i, 0, 2.1, 0, 0, 0);
      this.place(this.hair, i, 0, 2.1, 0, 0, 0);
      this.place(this.arms, i * 2, -0.7, 2.0, 0, pose.armLX, pose.armLZ);
      this.place(this.arms, i * 2 + 1, 0.7, 2.0, 0, pose.armRX, pose.armRZ);
      this.place(this.legs, i * 2, -0.25, 1.0, 0, pose.legLX, 0);
      this.place(this.legs, i * 2 + 1, 0.25, 1.0, 0, pose.legRX, 0);
      this.shadow.setMatrixAt(i, this.local.makeTranslation(st.x, st.y + 0.05, st.z));

      const skin = slot.profile?.skin ?? DEFAULT_LOOK.skin;
      const shirt = slot.profile?.shirt ?? DEFAULT_LOOK.shirt;
      const key = `${view.uid}|${skin}|${shirt}`;
      if (this.colorKey[i] !== key) {
        this.colorKey[i] = key;
        colorsChanged = true;
        this.torso.setColorAt(i, this.color.set(shirt));
        this.head.setColorAt(i, this.color.set(skin));
        this.arms.setColorAt(i * 2, this.color.set(skin));
        this.arms.setColorAt(i * 2 + 1, this.color.set(skin));
      }
    });

    const n = views.length;
    this.torso.count = this.head.count = this.hair.count = this.shadow.count = n;
    this.arms.count = this.legs.count = n * 2;
    for (const m of [this.torso, this.head, this.hair, this.arms, this.legs, this.shadow]) {
      m.instanceMatrix.needsUpdate = true;
    }
    if (colorsChanged) {
      for (const m of [this.torso, this.head, this.arms]) {
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
    this.updateLabels(views);
  }

  private place(
    m: THREE.InstancedMesh,
    index: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    rz: number,
  ) {
    this.qb.setFromEuler(this.euler.set(rx, 0, rz));
    this.local.compose(this.v.set(x, y, z), this.qb, this.one);
    this.out.multiplyMatrices(this.base, this.local);
    m.setMatrixAt(index, this.out);
  }

  /** Pose mengikuti field `anim` pemain lain; langkah dipercepat sesuai kecepatan hasil interpolasi. */
  private animate(slot: Slot, st: PresenceState, dt: number): void {
    if (!Number.isNaN(slot.x) && dt > 0) {
      const inst = Math.hypot(st.x - slot.x, st.z - slot.z) / dt;
      slot.speed += (Math.min(inst, 12) - slot.speed) * Math.min(1, dt * 8);
    }
    slot.x = st.x;
    slot.z = st.z;
    if (st.anim !== slot.anim) {
      slot.anim = st.anim;
      slot.t = 0;
    }
    const cycling = st.anim === "walk" || st.anim === "run";
    slot.t += dt * (cycling ? Math.max(0.6, slot.speed / STRIDE_REF_SPEED) : 1);
    blendPose(slot.pose, poseFor(st.anim, slot.t), 16, dt);
  }

  private updateLabels(views: { uid: string; dist: number; state: PresenceState }[]): void {
    const limit = REMOTE.maxLabels[this.quality];
    let used = 0;
    for (const view of views) {
      if (used >= limit) break;
      const name = this.slots.get(view.uid)?.profile?.name;
      if (!name || view.dist > REMOTE.labelDistance) continue;
      const tex = this.labelTexture(name);
      if (!tex) continue;
      const sprite = this.labels[used++];
      if (!sprite) break;
      const mat = sprite.material as THREE.SpriteMaterial;
      if (mat.map !== tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
      sprite.position.set(view.state.x, view.state.y + 3.9, view.state.z);
      sprite.visible = true;
    }
    for (let i = used; i < this.labels.length; i++)
      (this.labels[i] as THREE.Sprite).visible = false;
  }

  private labelTexture(name: string): THREE.Texture | undefined {
    const hit = this.labelTextures.get(name);
    if (hit) return hit;
    if (typeof document === "undefined") return undefined;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    ctx.fillStyle = "rgba(10,18,48,0.8)";
    ctx.beginPath();
    ctx.roundRect(4, 8, 248, 48, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 128, 33, 232);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.labelTextures.set(name, tex);
    return tex;
  }

  dispose(): void {
    this.labelTextures.forEach((t) => t.dispose());
    this.labelTextures.clear();
  }
}
