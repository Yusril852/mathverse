import { expect, it } from "vitest";
import { catalog } from "./catalog";
import { checkoutKey, sandboxLink } from "./sandbox";
const items = catalog.filter((i) => i.price > 0).slice(0, 2);
const url = "https://app.sandbox.midtrans.com/payment-links/demo";
const config = (url: string, amount = 3000) =>
  JSON.stringify({ [checkoutKey(items)]: { amount, url } });
it("memilih tautan sandbox sesuai isi dan nominal keranjang", () =>
  expect(sandboxLink([...items].reverse(), config(url))).toBe(url));
it("menolak produksi, nominal berbeda, dan kombinasi lain", () => {
  expect(sandboxLink(items, config(url.replace(".sandbox", "")))).toBeNull();
  expect(sandboxLink(items, config(url, 1))).toBeNull();
  expect(sandboxLink(items.slice(0, 1), config(url))).toBeNull();
});
it("konfigurasi kosong atau rusak tetap bisa memakai simulasi lokal", () => {
  expect(sandboxLink(items, undefined)).toBeNull();
  expect(sandboxLink(items, "?")).toBeNull();
});
