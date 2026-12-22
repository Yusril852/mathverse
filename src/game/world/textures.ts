import * as THREE from "three";

const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/** Huruf tebal berwarna dengan garis tepi gelap, mis. "?" atau "!". Tanpa DOM mengembalikan undefined. */
export function glyphTexture(ch: string, fill = "#fbbf24"): THREE.Texture | undefined {
  return canvasTexture(`glyph:${ch}:${fill}`, 64, (c) => {
    c.font = "bold 52px system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 8;
    c.strokeStyle = "#0a1230";
    c.strokeText(ch, 32, 36);
    c.fillStyle = fill;
    c.fillText(ch, 32, 36);
  });
}

/** Lingkaran gradasi transparan untuk pendar palsu (dipakai dengan additive blending). */
export function glowTexture(): THREE.Texture | undefined {
  return canvasTexture("glow", 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.35, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
