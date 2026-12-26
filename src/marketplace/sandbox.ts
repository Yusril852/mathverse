import type { Item } from "./catalog";

export function checkoutKey(items: Item[]) {
  return items
    .map((item) => item.id)
    .sort()
    .join("+");
}

// Payment Link dibuat merchant dengan nominal tetap dan metode QRIS.
export function sandboxLink(items: Item[], config: string | undefined) {
  if (!items.length || !config) return null;
  try {
    const entry = JSON.parse(config)[checkoutKey(items)];
    const total = items.reduce((sum, item) => sum + item.price, 0);
    if (entry?.amount !== total || typeof entry.url !== "string") return null;
    const url = new URL(entry.url);
    if (
      url.origin !== "https://app.sandbox.midtrans.com" ||
      url.username ||
      url.password ||
      !/^\/payment-links\/[A-Za-z0-9_-]+\/?$/.test(url.pathname) ||
      url.search ||
      url.hash
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}
