import { ApiError, readObject } from "./http";

const SANDBOX = "https://api.sandbox.midtrans.com";
export const ORDER_ID = /^mv14-[a-f0-9]{32}$/;
const AMOUNT = /^(0|[1-9][0-9]{0,8})(?:\.00)?$/;
const TX_ID = /^[a-zA-Z0-9-]{1,64}$/;
const encoder = new TextEncoder();

export type ProviderState = "pending" | "settled" | "failed" | "expired" | "refunded";
export interface ProviderOrder {
  order_id: string;
  amount_idr: number;
  provider_id: string | null;
}

const states = new Map<string, ProviderState>([
  ["pending", "pending"],
  ["settlement", "settled"],
  ["deny", "failed"],
  ["cancel", "failed"],
  ["failure", "failed"],
  ["expire", "expired"],
  ["refund", "refunded"],
]);

function amountOf(value: unknown) {
  return typeof value === "string" && AMOUNT.test(value) ? Number(value) : NaN;
}

async function callProvider(path: string, key: string, body?: object, notifyUrl?: string) {
  try {
    const reply = await fetch(SANDBOX + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Basic " + btoa(key + ":"),
        Accept: "application/json",
        ...(notifyUrl ? { "X-Override-Notification": notifyUrl } : {}),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    const payload = await readObject(reply, 32768);
    if (!body && payload.status_code === "404" && (reply.ok || reply.status === 404)) return null;
    if (!reply.ok) throw new Error("Provider unavailable");
    return payload;
  } catch {
    throw new ApiError(502, "midtrans_unavailable");
  }
}

function validated(payload: Record<string, unknown>, order: ProviderOrder) {
  const providerId = payload.transaction_id;
  const state =
    typeof payload.transaction_status === "string"
      ? states.get(payload.transaction_status)
      : undefined;
  if (
    !state ||
    payload.order_id !== order.order_id ||
    payload.payment_type !== "qris" ||
    payload.currency !== "IDR" ||
    amountOf(payload.gross_amount) !== order.amount_idr ||
    typeof providerId !== "string" ||
    !TX_ID.test(providerId) ||
    (order.provider_id && order.provider_id !== providerId) ||
    (state === "settled" && (payload.status_code !== "200" || payload.fraud_status !== "accept"))
  ) {
    throw new ApiError(409, "midtrans_transaction_mismatch");
  }
  const qrUrl = state === "pending" ? `${SANDBOX}/v2/qris/${providerId}/qr-code` : null;
  return { state, providerId, qrUrl };
}

export async function getStatus(order: ProviderOrder, key: string) {
  const payload = await callProvider(`/v2/${order.order_id}/status`, key);
  return payload ? validated(payload, order) : null;
}

export async function charge(order: ProviderOrder, key: string, notifyUrl?: string) {
  const payload = await callProvider(
    "/v2/charge",
    key,
    {
      payment_type: "qris",
      qris: { acquirer: "gopay" },
      transaction_details: { order_id: order.order_id, gross_amount: order.amount_idr },
    },
    notifyUrl,
  );
  if (!payload) throw new ApiError(502, "midtrans_unavailable");
  return validated(payload, order);
}

export async function verifyNotification(
  payload: Record<string, unknown>,
  signatureSecret: string,
) {
  const { order_id, status_code, gross_amount, signature_key } = payload;
  if (
    typeof order_id !== "string" ||
    !ORDER_ID.test(order_id) ||
    typeof status_code !== "string" ||
    !/^\d{3}$/.test(status_code) ||
    typeof gross_amount !== "string" ||
    !AMOUNT.test(gross_amount) ||
    typeof signature_key !== "string" ||
    !/^[a-fA-F0-9]{128}$/.test(signature_key)
  ) {
    throw new ApiError(400, "invalid_notification");
  }
  const digest = await crypto.subtle.digest(
    "SHA-512",
    encoder.encode(order_id + status_code + gross_amount + signatureSecret),
  );
  const bytes = Uint8Array.from(signature_key.match(/../g) ?? [], (byte) =>
    Number.parseInt(byte, 16),
  );
  if (!crypto.subtle.timingSafeEqual(digest, bytes)) throw new ApiError(401, "invalid_signature");
  return { orderId: order_id, amount: Number(gross_amount) };
}
