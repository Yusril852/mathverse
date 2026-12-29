import { catalog } from "../../src/marketplace/catalog";
import { ApiError } from "./http";
import { charge, getStatus, type ProviderOrder, type ProviderState } from "./midtrans";

type Order = ProviderOrder & {
  uid: string;
  sku: string;
  state: "creating" | ProviderState;
  qr_url: string | null;
  consent_id: string | null;
  idempotency_key: string;
};

const prices = new Map(
  catalog.filter((item) => item.available && item.price > 0).map((item) => [item.id, item.price]),
);

export async function orderById(db: D1Database, id: string) {
  return db.prepare("SELECT * FROM orders WHERE order_id = ?").bind(id).first<Order>();
}

export async function ownOrder(db: D1Database, id: string, uid: string) {
  const order = await orderById(db, id);
  if (!order || order.uid !== uid) throw new ApiError(404, "order_not_found");
  return order;
}

export async function viewableOrder(db: D1Database, id: string, uid: string) {
  const order = await db
    .prepare(
      `
    SELECT o.*, CASE WHEN c.guardian_uid = ? THEN 1 ELSE 0 END AS is_guardian
    FROM orders o JOIN guardian_consents c ON c.consent_id = o.consent_id
    JOIN qa_guardian_pairs p ON p.recipient_uid = c.recipient_uid
      AND p.guardian_uid = c.guardian_uid AND p.active = 1
    WHERE o.order_id = ? AND (o.uid = ? OR c.guardian_uid = ?)
  `,
    )
    .bind(uid, id, uid, uid)
    .first<Order & { is_guardian: number }>();
  if (!order) throw new ApiError(404, "order_not_found");
  return order;
}
export function priceFor(sku: string) {
  const amount = prices.get(sku);
  if (!amount) throw new ApiError(400, "unknown_sku");
  return amount;
}

export function publicOrder(order: Order, showQr: boolean) {
  return {
    orderId: order.order_id,
    sku: order.sku,
    amountIdr: order.amount_idr,
    currency: "IDR",
    state: order.state,
    qrUrl: showQr ? order.qr_url : null,
    sandbox: true,
  };
}

async function applyStatus(
  db: D1Database,
  order: Order,
  status: NonNullable<Awaited<ReturnType<typeof getStatus>>>,
) {
  const { state, qrUrl, providerId } = status;
  const updated = await db
    .prepare(
      `
    UPDATE orders SET state = ?, provider_id = ?, qr_url = ?
    WHERE order_id = ? AND (provider_id IS NULL OR provider_id = ?)
    AND ((state = 'creating')
      OR (state = 'pending' AND ? <> 'pending')
      OR (state = 'settled' AND ? = 'refunded'))
    RETURNING *
  `,
    )
    .bind(state, providerId, qrUrl, order.order_id, providerId, state, state)
    .first<Order>();
  return updated ?? ownOrder(db, order.order_id, order.uid);
}

export async function refreshOrder(
  db: D1Database,
  order: Order,
  key: string,
  fromWebhook: boolean,
) {
  if (!fromWebhook) {
    const now = Date.now();
    const lease = await db
      .prepare(
        `
      UPDATE orders SET sync_after = ?
      WHERE order_id = ? AND state IN ('creating', 'pending', 'settled') AND sync_after <= ?
    `,
      )
      .bind(now + 15000, order.order_id, now)
      .run();
    if (!lease.meta.changes) return ownOrder(db, order.order_id, order.uid);
  }
  const status = await getStatus(order, key);
  if (!status && fromWebhook) throw new ApiError(503, "midtrans_status_pending");
  if (status) return applyStatus(db, order, status);
  return ownOrder(db, order.order_id, order.uid);
}

export async function checkout(
  db: D1Database,
  consent: {
    recipient_uid: string;
    sku: string;
  } & (
    | { adultRetryKey: string }
    | { guardian_uid: string; consent_id: string; terms_version: string; expires_at: number }
  ),
  key: string,
  notifyUrl?: string,
) {
  const { recipient_uid: uid, sku } = consent;
  const retryKey =
    "adultRetryKey" in consent ? "adult-" + consent.adultRetryKey : consent.consent_id;
  const amount = priceFor(sku);
  const proposedId = "mv14-" + crypto.randomUUID().replaceAll("-", "");
  const now = Date.now();
  const inserted =
    "adultRetryKey" in consent
      ? await db
          .prepare(
            `
      INSERT INTO orders (order_id, uid, sku, idempotency_key, amount_idr, charge_after)
      SELECT ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM entitlements WHERE uid = ? AND sku = ?)
      ON CONFLICT DO NOTHING RETURNING *
    `,
          )
          .bind(proposedId, uid, sku, retryKey, amount, now + 15000, uid, sku)
          .first<Order>()
      : await db
          .prepare(
            `
    INSERT INTO orders (order_id, uid, sku, idempotency_key, amount_idr, charge_after, consent_id)
    SELECT ?, c.recipient_uid, c.sku, c.consent_id, c.amount_idr, ?, c.consent_id
    FROM guardian_consents c JOIN qa_guardian_pairs p ON p.recipient_uid = c.recipient_uid
      AND p.guardian_uid = c.guardian_uid AND p.active = 1
    WHERE c.consent_id = ? AND c.guardian_uid = ? AND c.approved_at IS NOT NULL
      AND c.revoked_at IS NULL AND c.expires_at > ? AND c.amount_idr = ? AND c.terms_version = ?
      AND NOT EXISTS (SELECT 1 FROM entitlements WHERE uid = c.recipient_uid AND sku = c.sku)
    ON CONFLICT DO NOTHING
    RETURNING *
  `,
          )
          .bind(
            proposedId,
            now + 15000,
            consent.consent_id,
            consent.guardian_uid,
            now,
            amount,
            consent.terms_version,
          )
          .first<Order>();
  const order =
    inserted ??
    (await db
      .prepare("SELECT * FROM orders WHERE uid = ? AND idempotency_key = ?")
      .bind(uid, retryKey)
      .first<Order>());
  if (!order) {
    const conflict = await db
      .prepare(
        `
      SELECT order_id, 0 AS owned FROM orders
      WHERE uid = ? AND sku = ? AND state IN ('creating', 'pending')
      UNION ALL
      SELECT order_id, 1 AS owned FROM entitlements WHERE uid = ? AND sku = ?
      LIMIT 1
    `,
      )
      .bind(uid, sku, uid, sku)
      .first<{ order_id: string; owned: number }>();
    if (!conflict) throw new ApiError(409, "consent_unavailable");
    return {
      conflict: conflict.owned ? "already_owned" : "checkout_in_progress",
      orderId: conflict.owned ? null : conflict.order_id,
    };
  }
  if (order.sku !== sku) throw new ApiError(409, "idempotency_key_reused");
  if (order.state !== "creating") return { order };

  if (!inserted) {
    const lease = await db
      .prepare(
        `
      UPDATE orders SET charge_after = ?
      WHERE order_id = ? AND state = 'creating' AND charge_after <= ?
    `,
      )
      .bind(now + 15000, order.order_id, now)
      .run();
    if (!lease.meta.changes) return { order: await ownOrder(db, order.order_id, uid) };
  }

  // A retry first looks up the same provider order, including after a lost charge response.
  let status = inserted ? null : await getStatus(order, key);
  if (!status) {
    if ("expires_at" in consent && Date.now() >= consent.expires_at)
      throw new ApiError(409, "consent_unavailable");
    status = await charge(order, key, notifyUrl);
  }
  if (status.state === "settled") {
    status = await getStatus(order, key);
    if (!status) throw new ApiError(503, "midtrans_status_pending");
  }
  return { order: await applyStatus(db, order, status) };
}

export async function entitlements(db: D1Database, uid: string) {
  const { results } = await db
    .prepare("SELECT sku FROM entitlements WHERE uid = ? ORDER BY sku")
    .bind(uid)
    .all<{ sku: string }>();
  return results.map((row) => row.sku);
}

export function isAdultOrder(order: Order, uid: string | undefined) {
  return (
    !!uid && order.uid === uid && !order.consent_id && order.idempotency_key.startsWith("adult-")
  );
}

export async function adultOrders(db: D1Database, uid: string) {
  const { results } = await db
    .prepare(
      `
    SELECT * FROM orders WHERE uid = ? AND consent_id IS NULL
      AND idempotency_key LIKE 'adult-%' ORDER BY rowid DESC LIMIT 30
  `,
    )
    .bind(uid)
    .all<Order>();
  return results.map((order) => ({
    ...publicOrder(order, true),
    consentId: order.idempotency_key.slice("adult-".length),
    role: "guardian",
    termsVersion: "adult-qa",
    status: "used",
    orderState: order.state,
  }));
}
