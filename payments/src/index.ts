import { avatarOutfit, saveAvatarOutfit } from "./avatar";
import { DEMO_PROJECT, requireUid, type AuthConfig } from "./auth";
import {
  CONSENT_ID,
  decideConsent,
  guardianConsent,
  listConsents,
  requestConsent,
} from "./consent";
import { ApiError, readObject } from "./http";
import { verifyNotification } from "./midtrans";
import {
  adultOrders,
  checkout,
  isAdultOrder,
  ownOrder,
  entitlements,
  orderById,
  publicOrder,
  refreshOrder,
  viewableOrder,
} from "./orders";

export interface Env extends AuthConfig {
  DB: D1Database;
  APP_ORIGIN: string;
  PAYMENTS_SANDBOX_ENABLED?: string;
  PAYMENTS_QA_ADULT_UID?: string;
  PAYMENTS_QA_WEBHOOK_URL?: string;
  PAYMENTS_QA_EXPIRES_AT?: string;
  PAYMENTS_QA_AVATAR_ENABLED?: string;
  MIDTRANS_SERVER_KEY?: string;
  MIDTRANS_SIGNATURE_SECRET_KEY?: string;
}

function sandboxKey(env: Env) {
  const key = env.MIDTRANS_SERVER_KEY;
  if (!key || !/^SB-Mid-server-[!-9;-~]+$/.test(key)) {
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
      const qaProject =
        env.FIREBASE_AUTH_MODE === "emulator"
          ? env.FIREBASE_PROJECT_ID === DEMO_PROJECT
          : /^mathverse-payments-qa(?:-[a-z0-9]+)?$/.test(env.FIREBASE_PROJECT_ID);
      if (env.PAYMENTS_SANDBOX_ENABLED !== "true" || !qaProject) {
        throw new ApiError(404, "sandbox_disabled");
      }
      if (origin && origin !== env.APP_ORIGIN) throw new ApiError(403, "origin_not_allowed");
      if (origin) headers.set("Access-Control-Allow-Origin", origin);
      const adultUid = env.FIREBASE_AUTH_MODE === "signed" ? env.PAYMENTS_QA_ADULT_UID : undefined;
      if (env.PAYMENTS_QA_EXPIRES_AT && !(Date.now() < Number(env.PAYMENTS_QA_EXPIRES_AT))) {
        throw new ApiError(404, "sandbox_disabled");
      }
      const authorizedUid = async () => {
        const uid = await requireUid(request, env);
        if (adultUid && uid !== adultUid) throw new ApiError(403, "qa_not_allowlisted");
        return uid;
      };
      const checkoutPath = path === "/v1/checkout";
      const avatarPath = env.PAYMENTS_QA_AVATAR_ENABLED === "true" && path === "/v1/avatar-outfit";
      const inventoryPath = path === "/v1/entitlements";
      const consentPath = path === "/v1/consents";
      const webhookPath = path === "/v1/webhooks/midtrans";
      const orderPath = path.match(/^\/v1\/orders\/(mv14-[a-f0-9]{32})(\/refresh)?$/);
      const decision = path.match(/^\/v1\/consents\/([0-9a-f-]+)\/(approve|revoke)$/);
      if (
        method === "OPTIONS" &&
        origin &&
        (checkoutPath || avatarPath || inventoryPath || orderPath || consentPath || decision)
      ) {
        headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type, Idempotency-Key");
        headers.set("Access-Control-Max-Age", "600");
        return new Response(null, { headers, status: 204 });
      }
      if (webhookPath && method === "POST") {
        const key = sandboxKey(env);
        const signatureSecret = env.MIDTRANS_SIGNATURE_SECRET_KEY;
        if (!signatureSecret) throw new ApiError(503, "sandbox_signature_unconfigured");
        const notification = await verifyNotification(
          await readObject(request, 8192),
          signatureSecret,
        );
        const order = await orderById(env.DB, notification.orderId);
        if (!order || (adultUid ? !isAdultOrder(order, adultUid) : !order.consent_id))
          throw new ApiError(404, "order_not_found");
        if (notification.amount !== order.amount_idr) throw new ApiError(409, "amount_mismatch");
        await refreshOrder(env.DB, order, key, true);
        return json({ received: true });
      }
      if (consentPath && method === "GET") {
        const uid = await authorizedUid();
        return json({
          consents: adultUid ? await adultOrders(env.DB, uid) : await listConsents(env.DB, uid),
        });
      }
      if (!adultUid && consentPath && method === "POST") {
        const uid = await requireUid(request, env);
        const body = await readObject(request, 1024);
        if (Object.keys(body).length !== 1 || typeof body.sku !== "string") {
          throw new ApiError(400, "invalid_consent");
        }
        return json(await requestConsent(env.DB, uid, body.sku), 201);
      }
      const consentId = decision?.[1];
      if (!adultUid && consentId && CONSENT_ID.test(consentId) && method === "POST") {
        const guardian = await requireUid(request, env);
        const { sku, amountIdr, termsVersion } = await readObject(request, 1024);
        if (
          typeof sku !== "string" ||
          typeof amountIdr !== "number" ||
          typeof termsVersion !== "string"
        ) {
          throw new ApiError(400, "invalid_consent");
        }
        return json(
          await decideConsent(
            env.DB,
            consentId,
            guardian,
            sku,
            amountIdr,
            termsVersion,
            decision[2] === "approve" ? "approve" : "revoke",
          ),
        );
      }
      if (avatarPath && (method === "GET" || method === "POST")) {
        const uid = await authorizedUid();
        if (method === "POST") {
          await saveAvatarOutfit(env.DB, uid, await readObject(request, 1024));
          return new Response(null, { headers, status: 204 });
        }
        return json(await avatarOutfit(env.DB, uid));
      }
      if (checkoutPath && method === "POST") {
        const guardian = await authorizedUid();
        const id = request.headers.get("Idempotency-Key");
        if (!id || !CONSENT_ID.test(id)) throw new ApiError(400, "invalid_idempotency_key");
        const body = await readObject(request, 1024);
        if (Object.keys(body).length !== 1 || typeof body.sku !== "string") {
          throw new ApiError(400, "invalid_checkout");
        }
        if (env.PAYMENTS_QA_AVATAR_ENABLED === "true")
          throw new ApiError(403, "qa_checkout_disabled");
        const consent = adultUid
          ? { recipient_uid: guardian, sku: body.sku, adultRetryKey: id }
          : await guardianConsent(env.DB, id, guardian);
        if (consent.sku !== body.sku) throw new ApiError(409, "idempotency_key_reused");
        const result = await checkout(
          env.DB,
          consent,
          sandboxKey(env),
          adultUid ? env.PAYMENTS_QA_WEBHOOK_URL : undefined,
        );
        if (!result.order) return json({ error: result.conflict, orderId: result.orderId }, 409);
        return json(publicOrder(result.order, true), result.order.state === "creating" ? 202 : 200);
      }
      if (inventoryPath && method === "GET") {
        return json({ skus: await entitlements(env.DB, await authorizedUid()) });
      }
      const id = orderPath?.[1];
      if (id && method === (orderPath[2] ? "POST" : "GET")) {
        const uid = await authorizedUid();
        const order = adultUid
          ? await ownOrder(env.DB, id, uid)
          : await viewableOrder(env.DB, id, uid);
        if (adultUid && !isAdultOrder(order, adultUid)) throw new ApiError(404, "order_not_found");
        return json(
          publicOrder(
            orderPath[2] ? await refreshOrder(env.DB, order, sandboxKey(env), false) : order,
            !!adultUid || ("is_guardian" in order && order.is_guardian === 1),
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
