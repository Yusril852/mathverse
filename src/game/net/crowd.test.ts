import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { RemoteCrowd } from "./crowd";
import { PRESENCE, type PresenceState } from "./presence";
import { REMOTE } from "./remote";

const st = (o: Partial<PresenceState> = {}): PresenceState => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
  anim: "idle",
  t: 0,
  ...o,
});
const NOW = 10_000;
const meshes = (c: RemoteCrowd) => {
  const out: THREE.InstancedMesh[] = [];
  c.object.traverse((o) => o instanceof THREE.InstancedMesh && out.push(o));
  return out;
};
const run = (c: RemoteCrowd, px = 0, pz = 0, frames = 30) => {
  for (let i = 0; i < frames; i++) c.update(1 / 30, NOW + i * 33, px, pz);
};

describe("RemoteCrowd", () => {
  it("menggambar semua pemain dengan enam draw call tetap (instancing)", () => {
    const c = new RemoteCrowd();
    for (let i = 0; i < 10; i++) c.upsert(`p${i}`, st({ x: i }), NOW - 1000);
    run(c);
    expect(meshes(c)).toHaveLength(6);
    const small = meshes(c).filter((m) => m.visible && m.count > 0).length;
    for (let i = 10; i < 25; i++) c.upsert(`p${i}`, st({ x: i }), NOW - 1000);
    run(c);
    expect(meshes(c).filter((m) => m.visible && m.count > 0).length).toBe(small);
  });

  it("membatasi jumlah pemain yang digambar menurut kualitas", () => {
    const c = new RemoteCrowd();
    for (let i = 0; i < 30; i++) c.upsert(`p${i}`, st({ x: i + 1 }), NOW - 1000);
    const torso = () => meshes(c)[0] as THREE.InstancedMesh;
    c.setQuality("low");
    run(c);
    expect(torso().count).toBe(REMOTE.maxVisible.low);
    c.setQuality("high");
    run(c);
    expect(torso().count).toBe(REMOTE.maxVisible.high);
    const arms = meshes(c)[3] as THREE.InstancedMesh;
    expect(arms.count).toBe(REMOTE.maxVisible.high * 2);
  });

  it("meletakkan avatar di posisi pemain lain setelah interpolasi", () => {
    const c = new RemoteCrowd();
    c.upsert("a", st({ x: 4, y: 1, z: -6 }), NOW - 2000);
    run(c, 0, 0, 5);
    const m = new THREE.Matrix4();
    (meshes(c)[0] as THREE.InstancedMesh).getMatrixAt(0, m);
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    expect(p.x).toBeCloseTo(4, 1);
    expect(p.z).toBeCloseTo(-6, 1);
    expect(p.y).toBeGreaterThanOrEqual(1);
  });

  it("meminta profil sekali per pemain saat pertama terlihat, bukan tiap frame", () => {
    const need = vi.fn();
    const c = new RemoteCrowd(need);
    c.upsert("a", st(), NOW - 1000);
    c.upsert("b", st({ x: 2 }), NOW - 1000);
    run(c, 0, 0, 60);
    expect(need).toHaveBeenCalledTimes(2);
    c.setProfile("a", { name: "Aljabar-7K4M2", skin: "#8d5524", shirt: "#ff0000" });
    run(c, 0, 0, 10);
    expect(need).toHaveBeenCalledTimes(2);
  });

  it("tidak meminta profil pemain yang tidak pernah terlihat (di luar batas)", () => {
    const need = vi.fn();
    const c = new RemoteCrowd(need);
    c.setQuality("low");
    for (let i = 0; i < 20; i++) c.upsert(`p${i}`, st({ x: i + 1 }), NOW - 1000);
    run(c);
    expect(need).toHaveBeenCalledTimes(REMOTE.maxVisible.low);
  });

  it("memakai warna kulit dan kaus dari profil publik", () => {
    const c = new RemoteCrowd();
    c.upsert("a", st(), NOW - 1000);
    c.setProfile("a", { name: "X", skin: "#8d5524", shirt: "#ff0000" });
    run(c);
    const col = new THREE.Color();
    (meshes(c)[0] as THREE.InstancedMesh).getColorAt(0, col);
    expect(col.getHexString()).toBe(new THREE.Color("#ff0000").getHexString());
    (meshes(c)[1] as THREE.InstancedMesh).getColorAt(0, col);
    expect(col.getHexString()).toBe(new THREE.Color("#8d5524").getHexString());
  });

  it("menghapus pemain yang keluar dan membuang pemain hantu", () => {
    const c = new RemoteCrowd();
    c.upsert("a", st(), NOW - 1000);
    c.upsert("b", st({ x: 3 }), NOW - 1000);
    run(c);
    expect((meshes(c)[0] as THREE.InstancedMesh).count).toBe(2);
    c.remove("a");
    run(c);
    expect((meshes(c)[0] as THREE.InstancedMesh).count).toBe(1);
    for (let i = 0; i < 400; i++) c.update(0.5, NOW + PRESENCE.staleMs + i * 500, 0, 0);
    expect(c.size).toBe(0);
  });

  it("clear mengosongkan semua pemain", () => {
    const c = new RemoteCrowd();
    c.upsert("a", st(), NOW - 1000);
    c.clear();
    run(c);
    expect((meshes(c)[0] as THREE.InstancedMesh).count).toBe(0);
  });
});
