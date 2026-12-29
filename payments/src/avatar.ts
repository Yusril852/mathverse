import { catalog, sanitize, type Look } from "../../src/marketplace/catalog";
import { ApiError } from "./http";

const paidCatalog = catalog.filter((item) => item.available && item.price > 0);

export async function avatarOutfit(db: D1Database, uid: string) {
  const { results } = await db
    .prepare(
      `SELECT e.sku, (j.value = e.order_id) AS equipped
       FROM entitlements e
       LEFT JOIN paid_avatar_outfits a ON a.uid = e.uid
       LEFT JOIN json_each(a.equipped_orders) j ON j.key = e.sku
       WHERE e.uid = ? ORDER BY e.sku`,
    )
    .bind(uid)
    .all<{ sku: string; equipped: number | null }>();
  const skus = results.map(({ sku }) => sku);
  const equipped = new Set(results.filter((row) => row.equipped === 1).map(({ sku }) => sku));
  const look: Look = {};
  for (const item of paidCatalog) {
    if (equipped.has(item.id)) look[item.slot] = item.id;
  }
  return { skus, look: sanitize(look, skus) };
}

export async function saveAvatarOutfit(db: D1Database, uid: string, raw: Record<string, unknown>) {
  const skus = Object.entries(raw).map(([slot, sku]) => {
    const item = paidCatalog.find((item) => item.slot === slot && item.id === sku);
    if (!item) throw new ApiError(400, "invalid_avatar_outfit");
    return item.id;
  });
  if (Object.keys(sanitize(raw as Look, skus)).length !== skus.length)
    throw new ApiError(400, "invalid_avatar_outfit");

  // Match the active order and replace the entire paid outfit in one statement.
  // A refunded item's order ID can never match an entitlement from a later purchase.
  const saved = await db
    .prepare(
      `WITH eligible AS (
         SELECT sku, order_id FROM entitlements
         WHERE uid = ? AND sku IN (SELECT value FROM json_each(?))
       )
       INSERT INTO paid_avatar_outfits (uid, equipped_orders)
       SELECT ?, json_group_object(sku, order_id) FROM eligible HAVING COUNT(*) = ?
       ON CONFLICT(uid) DO UPDATE SET equipped_orders = excluded.equipped_orders
       RETURNING uid`,
    )
    .bind(uid, JSON.stringify(skus), uid, skus.length)
    .first();
  if (!saved) throw new ApiError(403, "avatar_entitlement_required");
}
