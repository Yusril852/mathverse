import console from "node:console";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Box3, Vector3, Texture } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const items = JSON.parse(readFileSync("src/marketplace/imported.json", "utf8"));
const files = readdirSync("public/shop-assets", { recursive: true })
  .filter((file) => file.endsWith(".glb"))
  .map((file) => "/shop-assets/" + file.replaceAll("\\", "/"));
assert.equal(files.length, 160);
assert.equal(items.length, 160);
assert.deepEqual(new Set(items.map((i) => i.model)), new Set(files));
const counts = new Map();
const loader = new GLTFLoader();
// Node audits embedded image bounds and geometry. Browser sampling exercises image decoding.
loader.register(() => ({ name: "auditGeometry", loadTexture: async () => new Texture() }));
const sizes = {};
for (const { model, slot, id, price } of items) {
  const theme = model.split("/")[2];
  assert.equal(price, 0, id);
  const key = theme + "/" + slot;
  counts.set(key, (counts.get(key) ?? 0) + 1);
  const data = readFileSync("public" + model);
  assert.equal(data.readUInt32LE(0), 0x46546c67, id);
  assert.equal(data.readUInt32LE(4), 2, id);
  assert.equal(data.readUInt32LE(8), data.length, id);
  const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString());
  assert.ok(
    [...(json.buffers ?? []), ...(json.images ?? [])].every((asset) => !asset.uri),
    id,
  );
  for (const image of json.images ?? []) {
    const view = json.bufferViews[image.bufferView];
    assert.ok(
      view.byteLength > 0 && (view.byteOffset ?? 0) + view.byteLength <= json.buffers[0].byteLength,
      id,
    );
  }
  const { scene } = await loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    "",
  );
  if (slot === "shoes")
    for (const side of ["left", "right"]) assert.ok(scene.getObjectByName("shoe_" + side), id);
  scene.updateMatrixWorld();
  const box = new Box3().setFromObject(scene, true);
  const extent = box.getSize(new Vector3()).multiplyScalar(1.8);
  assert.ok(
    !box.isEmpty() && [...box.min, ...box.max].every(Number.isFinite) && Math.min(...extent) > 0,
    id,
  );
  const info = (sizes[slot] ??= { min: Infinity, max: 0 });
  info.min = Math.min(info.min, Math.max(...extent));
  info.max = Math.max(info.max, Math.max(...extent));
  scene.traverse((node) => {
    assert.ok(node.matrixWorld.elements.every(Number.isFinite), id);
    if (!node.isMesh) return;
    const { index, attributes } = node.geometry;
    if (index) for (const i of index.array) assert.ok(i < attributes.position.count, id);
    node.geometry.dispose();
    for (const mat of [node.material].flat()) mat.dispose();
  });
}
assert.equal(new Set(items.map((i) => i.slot)).size, 8);
assert.equal(new Set(items.map((i) => i.model.split("/")[2])).size, 5);
assert.equal(counts.size, 40);
assert.ok([...counts.values()].every((n) => n === 4));
console.table(sizes);
console.log("PASS 160 GLB, 5 tema × 8 slot × 4 varian");
