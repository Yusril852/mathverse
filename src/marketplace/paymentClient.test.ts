import { afterEach, expect, it, vi } from "vitest";
import { paymentClient, qrImageUrl, type Consent } from "./paymentClient";

afterEach(() => vi.unstubAllGlobals());

const consent: Consent = {
  consentId: "79e31d3f-6800-4bba-a48b-d1b72474bac8",
  sku: "head_prism",
  role: "guardian",
  amountIdr: 1500,
  termsVersion: "sandbox-14c-v1",
  status: "approved",
  orderId: null,
  orderState: null,
  qrUrl: null,
};

it("mengirim ID token serta SKU, nominal dan versi yang dilihat wali saat menyetujui", async () => {
  const http = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(async () =>
    Response.json(consent),
  );
  vi.stubGlobal("fetch", http);
  const client = paymentClient("http://127.0.0.1:8787", {
    getIdToken: async () => "fixture-token",
  });
  await client.decide(consent, "approve");
  const [url, options] = http.mock.calls[0]!;
  expect(url).toBe("http://127.0.0.1:8787/v1/consents/" + consent.consentId + "/approve");
  expect(new Headers(options.headers).get("Authorization")).toBe("Bearer fixture-token");
  expect(JSON.parse(String(options.body))).toEqual({
    sku: consent.sku,
    amountIdr: 1500,
    termsVersion: consent.termsVersion,
  });
});

it("menggunakan persetujuan yang sama sebagai kunci checkout saat retry", async () => {
  const http = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(async () =>
    Response.json({ orderId: "test" }),
  );
  vi.stubGlobal("fetch", http);
  const client = paymentClient("http://127.0.0.1:8787", {
    getIdToken: async () => "fixture-token",
  });
  await client.checkout(consent);
  await client.checkout(consent);
  for (const [url, options] of http.mock.calls) {
    expect(url).toBe("http://127.0.0.1:8787/v1/checkout");
    expect(new Headers(options.headers).get("Idempotency-Key")).toBe(consent.consentId);
    expect(JSON.parse(String(options.body))).toEqual({ sku: consent.sku });
  }
});

it("menampilkan gambar QR dari Sandbox Midtrans saja", () => {
  const qr = "https://api.sandbox.midtrans.com/v2/qris/abc-123/qr-code";
  expect(qrImageUrl(qr)).toBe(qr);
  expect(qrImageUrl(qr.replace("api.sandbox", "api"))).toBeUndefined();
  expect(qrImageUrl(qr.replace("https://", "https://salah.example/"))).toBeUndefined();
});
