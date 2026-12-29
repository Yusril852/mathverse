import { ApiError } from "./http";
import { priceFor } from "./orders";

export const CONSENT_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const TERMS_VERSION = "sandbox-14c-v1";
const HOUR = 3_600_000;

interface Consent {
  consent_id: string;
  recipient_uid: string;
  guardian_uid: string;
  sku: string;
  amount_idr: number;
  terms_version: string;
  expires_at: number;
  approved_at: number | null;
  revoked_at: number | null;
  order_id?: string | null;
  order_state?: string | null;
  qr_url?: string | null;
}

function view(c: Consent, uid: string, now: number) {
  const isGuardian = c.guardian_uid === uid;
  return {
    consentId: c.consent_id,
    role: isGuardian ? "guardian" : "recipient",
    sku: c.sku,
    amountIdr: c.amount_idr,
    currency: "IDR",
    termsVersion: c.terms_version,
    expiresAt: c.expires_at,
    status: c.order_id
      ? "used"
      : c.revoked_at
        ? "revoked"
        : c.expires_at <= now
          ? "expired"
          : c.approved_at
            ? "approved"
            : "requested",
    orderId: c.order_id ?? null,
    orderState: c.order_state ?? null,
    qrUrl: isGuardian ? (c.qr_url ?? null) : null,
  };
}

export async function requestConsent(db: D1Database, uid: string, sku: string) {
  const price = priceFor(sku);
  const now = Date.now();
  const findExisting = db
    .prepare(
      `
    SELECT c.* FROM guardian_consents c JOIN qa_guardian_pairs p
      ON p.recipient_uid = c.recipient_uid AND p.guardian_uid = c.guardian_uid AND p.active = 1
    WHERE c.recipient_uid = ? AND c.sku = ? AND c.amount_idr = ? AND c.terms_version = ?
      AND c.expires_at > ? AND c.revoked_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM orders WHERE consent_id = c.consent_id)
    ORDER BY c.expires_at DESC LIMIT 1
  `,
    )
    .bind(uid, sku, price, TERMS_VERSION, now);
  const existing = await findExisting.first<Consent>();
  if (existing) return view(existing, uid, now);
  const consent = await db
    .prepare(
      `
    INSERT INTO guardian_consents
      (consent_id, recipient_uid, guardian_uid, sku, amount_idr, terms_version, expires_at)
    SELECT ?, p.recipient_uid, p.guardian_uid, ?, ?, ?, ? FROM qa_guardian_pairs p
    WHERE p.recipient_uid = ? AND p.active = 1
      AND NOT EXISTS (
        SELECT 1 FROM guardian_consents c WHERE c.recipient_uid = p.recipient_uid
          AND c.guardian_uid = p.guardian_uid AND c.sku = ? AND c.amount_idr = ? AND c.terms_version = ?
          AND c.expires_at > ? AND c.revoked_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM orders WHERE consent_id = c.consent_id)
      )
    RETURNING *
  `,
    )
    .bind(
      crypto.randomUUID(),
      sku,
      price,
      TERMS_VERSION,
      now + HOUR,
      uid,
      sku,
      price,
      TERMS_VERSION,
      now,
    )
    .first<Consent>();
  const current = consent ?? (await findExisting.first<Consent>());
  if (!current) throw new ApiError(403, "qa_pair_required");
  return view(current, uid, now);
}

export async function listConsents(db: D1Database, uid: string) {
  const { results } = await db
    .prepare(
      `
    SELECT c.*, o.order_id, o.state AS order_state, o.qr_url FROM guardian_consents c
    JOIN qa_guardian_pairs p ON p.recipient_uid = c.recipient_uid
      AND p.guardian_uid = c.guardian_uid AND p.active = 1
    LEFT JOIN orders o ON o.consent_id = c.consent_id
    WHERE c.recipient_uid = ? OR c.guardian_uid = ?
    ORDER BY c.expires_at DESC, c.consent_id DESC LIMIT 30
  `,
    )
    .bind(uid, uid)
    .all<Consent>();
  return results.map((c) => view(c, uid, Date.now()));
}

export async function decideConsent(
  db: D1Database,
  id: string,
  guardian: string,
  sku: string,
  amount: number,
  terms: string,
  action: "approve" | "revoke",
) {
  const now = Date.now();
  if (priceFor(sku) !== amount || terms !== TERMS_VERSION) throw new ApiError(409, "terms_changed");
  const consent = await db
    .prepare(
      `
    UPDATE guardian_consents
    SET approved_at = CASE WHEN ? = 'approve' THEN COALESCE(approved_at, ?) ELSE approved_at END,
      revoked_at = CASE WHEN ? = 'revoke' THEN ? ELSE revoked_at END
    WHERE consent_id = ? AND guardian_uid = ? AND sku = ? AND amount_idr = ? AND terms_version = ?
      AND expires_at > ? AND revoked_at IS NULL
      AND EXISTS (SELECT 1 FROM qa_guardian_pairs p WHERE p.recipient_uid = guardian_consents.recipient_uid
        AND p.guardian_uid = guardian_consents.guardian_uid AND p.active = 1)
      AND NOT EXISTS (SELECT 1 FROM orders WHERE consent_id = guardian_consents.consent_id)
    RETURNING *
  `,
    )
    .bind(action, now, action, now, id, guardian, sku, amount, terms, now)
    .first<Consent>();
  if (!consent) throw new ApiError(409, "consent_unavailable");
  return view(consent, guardian, now);
}

export async function guardianConsent(db: D1Database, id: string, uid: string) {
  const consent = await db
    .prepare(
      `
    SELECT c.* FROM guardian_consents c JOIN qa_guardian_pairs p
      ON p.recipient_uid = c.recipient_uid AND p.guardian_uid = c.guardian_uid AND p.active = 1
    WHERE c.consent_id = ? AND c.guardian_uid = ? AND c.approved_at IS NOT NULL
      AND c.revoked_at IS NULL
  `,
    )
    .bind(id, uid)
    .first<Consent>();
  if (!consent) throw new ApiError(403, "guardian_approval_required");
  if (consent.terms_version !== TERMS_VERSION || consent.amount_idr !== priceFor(consent.sku)) {
    throw new ApiError(409, "terms_changed");
  }
  return consent;
}
