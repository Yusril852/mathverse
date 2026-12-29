import { requireUid, type AuthConfig } from "./auth";
import { ApiError, readObject } from "./http";
import { ORDER_ID, verifyNotification } from "./midtrans";
import { checkout, entitlements, orderById, ownOrder, publicOrder, refreshOrder } from "./orders";

export interface Env extends AuthConfig {
  DB: D1Database;
  APP_ORIGIN: string;
  MIDTRANS_SERVER_KEY?: string;
}

const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{16,80}$/;

function sandboxKey(env: Env) {
  const key = env.MIDTRANS_SERVER_KEY;
  if (!key || !/^SB-Mid-server-[A-Za-z0-9_-]+$/.test(key)) {
    throw new ApiError(503, "sandbox_unconfigured");
  }
  return key;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    const origin = request.headers.get("Origin");
    const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin" });
    const json = (payload: object, status = 200) => Response.json(payload, { headers, status });
    const method = request.method;

    try {
      if (origin && origin !== env.APP_ORIGIN) throw new ApiError(403, "origin_not_allowed");
      if (origin) headers.set("Access-Control-Allow-Origin", origin);
      const checkoutPath = path === "/v1/checkout";
      const inventoryPath = path === "/v1/entitlements";
      const webhookPath = path === "/v1/webhooks/midtrans";
      const orderPath = path.match(/^\/v1\/orders\/(mv14-[a-f0-9]{32})(\/refresh)?$/);
      if (method === "OPTIONS" && origin && (checkoutPath || inventoryPath || orderPath)) {
        headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type, Idempotency-Key");
        headers.set("Access-Control-Max-Age", "600");
        return new Response(null, { headers, status: 204 });
      }

      if (webhookPath && method === "POST") {
        const key = sandboxKey(env);
        const notification = await verifyNotification(await readObject(request, 8192), key);
        const order = await orderById(env.DB, notification.orderId);
        if (!order) throw new ApiError(404, "order_not_found");
        if (notification.amount !== order.amount_idr) throw new ApiError(409, "amount_mismatch");
        await refreshOrder(env.DB, order, key, true);
        return json({ received: true });
      }

      if (checkoutPath && method === "POST") {
        const uid = await requireUid(request, env);
        const idempotencyKey = request.headers.get("Idempotency-Key");
        if (!idempotencyKey || !IDEMPOTENCY_KEY.test(idempotencyKey)) {
          throw new ApiError(400, "invalid_idempotency_key");
        }
        const body = await readObject(request, 1024);
        if (Object.keys(body).length !== 1 || typeof body.sku !== "string") {
          throw new ApiError(400, "invalid_checkout");
        }
        const result = await checkout(env.DB, uid, body.sku, idempotencyKey, sandboxKey(env));
        if (!result.order) return json({ error: result.conflict, orderId: result.orderId }, 409);
        return json(publicOrder(result.order), result.order.state === "creating" ? 202 : 200);
      }

      if (inventoryPath && method === "GET") {
        return json({ skus: await entitlements(env.DB, await requireUid(request, env)) });
      }

      const id = orderPath?.[1];
      if (id && ORDER_ID.test(id) && method === (orderPath[2] ? "POST" : "GET")) {
        const order = await ownOrder(env.DB, id, await requireUid(request, env));
        return json(
          publicOrder(
            orderPath[2] ? await refreshOrder(env.DB, order, sandboxKey(env), false) : order,
          ),
        );
      }

      throw new ApiError(404, "not_found");
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.code }, error.status);
      console.error(JSON.stringify({ event: "payments_request_failed" }));
      return json({ error: "unavailable" }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
