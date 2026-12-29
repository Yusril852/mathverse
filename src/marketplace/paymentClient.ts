import type { User } from "firebase/auth";
import type { Look } from "./catalog";

type UserToken = Pick<User, "getIdToken">;
export type OrderState = "creating" | "pending" | "settled" | "failed" | "expired" | "refunded";
export interface Consent {
  consentId: string;
  role: "guardian" | "recipient";
  sku: string;
  amountIdr: number;
  termsVersion: string;
  status: "requested" | "approved" | "revoked" | "expired" | "used";
  orderId: string | null;
  orderState: OrderState | null;
  qrUrl: string | null;
}

export class PaymentError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export function paymentClient(base: string, user: UserToken) {
  async function call<T>(path: string, options?: { body?: object; retryKey?: string }) {
    const headers = new Headers({ Authorization: "Bearer " + (await user.getIdToken()) });
    if (options?.body) headers.set("Content-Type", "application/json");
    if (options?.retryKey) headers.set("Idempotency-Key", options.retryKey);
    const response = await fetch(base + path, {
      method: options ? "POST" : "GET",
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 204) return undefined as T;
    const data = await response.json();
    if (!response.ok)
      throw new PaymentError(typeof data.error === "string" ? data.error : "unavailable");
    return data as T;
  }
  return {
    outfit: () => call<{ skus: string[]; look: Look }>("/v1/avatar-outfit"),
    saveOutfit: (look: Look) => call<void>("/v1/avatar-outfit", { body: look }),
    inventory: () => call<{ skus: string[] }>("/v1/entitlements"),
    consents: () => call<{ consents: Consent[] }>("/v1/consents"),
    request: (sku: string) => call<Consent>("/v1/consents", { body: { sku } }),
    decide: ({ consentId, sku, amountIdr, termsVersion }: Consent, action: "approve" | "revoke") =>
      call<Consent>(`/v1/consents/${consentId}/${action}`, {
        body: { sku, amountIdr, termsVersion },
      }),
    checkout: ({ consentId, sku }: Pick<Consent, "consentId" | "sku">) =>
      call<{ orderId: string }>("/v1/checkout", { body: { sku }, retryKey: consentId }),
    reconcile: (orderId: string) =>
      call<{ state: OrderState }>(`/v1/orders/${orderId}/refresh`, {}),
  };
}

export function qrImageUrl(url: string | null) {
  return url &&
    /^https:\/\/api\.sandbox\.midtrans\.com\/v2\/qris\/[A-Za-z0-9-]{1,64}\/qr-code$/.test(url)
    ? url
    : undefined;
}
