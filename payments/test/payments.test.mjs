import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { decodeJwt, exportJWK, generateKeyPair, SignJWT, UnsecuredJWT } from "jose";
import { convertV4MiniflareOptions, Miniflare, Response as WorkerResponse } from "miniflare";

const bundle = fileURLToPath(
  new URL("../.cloudflare/output/v1/workers/default/bundle/index.js", import.meta.url),
);
const migrations = ["0001_payments", "0002_guardian_consent", "0003_avatar_outfits"];
async function migrate(target) {
  for (const name of migrations) {
    const sql = await readFile(new URL("../migrations/" + name + ".sql", import.meta.url), "utf8");
    await target.batch(
      sql
        .trim()
        .split(/;\r?\n(?:\r?\n)*(?=CREATE |ALTER )/)
        .map((statement) => target.prepare(statement)),
    );
  }
}
const key = "SB-Mid-server-synthetic-fixture";
const notificationKey = randomUUID();
const qaGuardian = "synthetic-guardian";
const project = "mathverse-payments-qa";
const origin = "http://127.0.0.1:5100";
const api = "https://payments.example.test";
const sandbox = "https://api.sandbox.midtrans.com";
const fakeMidtrans = new Map();
const timings = [];
const { publicKey, privateKey } = await generateKeyPair("RS256");
const publicJwk = { ...(await exportJWK(publicKey)), alg: "RS256", kid: "fixture" };
let mf, db, alice, bob, guardian;
let charges = 0;
let statusQueries = 0;
let lostResponse = false;

function token(uid, claims = {}, signingKey = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    sub: uid,
    aud: project,
    iss: `https://securetoken.google.com/${project}`,
    iat: now,
    exp: now + 1800,
    auth_time: now,
    firebase: { sign_in_provider: "password" },
    ...claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: "fixture" })
    .sign(signingKey);
}

const fixture = (id, state, amount, providerId = randomUUID()) => ({
  order_id: id,
  transaction_status: state,
  status_code: state === "pending" ? "201" : "200",
  transaction_id: providerId,
  payment_type: "qris",
  fraud_status: "accept",
  currency: "IDR",
  gross_amount: amount + ".00",
});

function workerOptions(overrides = {}) {
  return {
    modules: true,
    scriptPath: bundle,
    compatibilityDate: "2026-12-29",
    d1Databases: { DB: "payments-test" },
    bindings: {
      APP_ORIGIN: origin,
      MIDTRANS_SERVER_KEY: key,
      MIDTRANS_SIGNATURE_SECRET_KEY: notificationKey,
      FIREBASE_PROJECT_ID: project,
      PAYMENTS_SANDBOX_ENABLED: "true",
    },
    ...overrides,
  };
}

async function provider(request) {
  const url = new URL(request.url);
  if (url.origin === "https://www.googleapis.com") {
    assert.equal(url.pathname, "/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
    return WorkerResponse.json({ keys: [publicJwk] });
  }
  assert.equal(url.origin, sandbox);
  assert.equal(request.headers.get("Authorization"), "Basic " + btoa(key + ":"));
  if (url.pathname === "/v2/charge") {
    assert.equal(request.method, "POST");
    const data = await request.json();
    assert.equal(data.payment_type, "qris");
    assert.equal(data.qris.acquirer, "gopay");
    const { order_id: id, gross_amount: amount } = data.transaction_details;
    assert.equal(fakeMidtrans.has(id), false, "charge called twice with the same order ID");
    assert.ok([1000, 1500, 2000].includes(amount));
    charges++;
    const tx = fixture(id, "pending", amount);
    fakeMidtrans.set(id, tx);
    if (lostResponse) {
      lostResponse = false;
      return WorkerResponse.json({ error: "synthetic_connection_lost" }, { status: 503 });
    }
    return WorkerResponse.json(tx);
  }
  assert.equal(request.method, "GET");
  const tx = fakeMidtrans.get(url.pathname.split("/")[2]);
  statusQueries++;
  return tx ? WorkerResponse.json(tx) : WorkerResponse.json({ status_code: "404" });
}

before(async () => {
  mf = new Miniflare(
    convertV4MiniflareOptions({
      inspectorPort: 0,
      workers: [
        workerOptions({ name: "payments", outboundService: provider, tails: ["metrics"] }),
        workerOptions({
          name: "avatar",
          outboundService: provider,
          bindings: { ...workerOptions().bindings, PAYMENTS_QA_AVATAR_ENABLED: "true" },
        }),
        {
          name: "metrics",
          modules: true,
          compatibilityDate: "2026-12-29",
          script: `export default {
          async tail(events, env) {
            await env.REPORT.fetch("https://metrics.example.test", {
              method: "POST",
              body: JSON.stringify(events.map(event => ({
                id: event.event?.request?.headers?.["x-qa-request"],
                cpu: event.cpuTime,
              }))),
            });
          },
        };`,
          serviceBindings: {
            REPORT: async (request) => {
              timings.push(...(await request.json()));
              return new WorkerResponse("ok");
            },
          },
        },
      ],
    }),
  );
  db = await mf.getD1Database("DB", "payments");
  await db.prepare("SELECT 1").first();
  await migrate(db);
  alice = await token("synthetic-alice");
  bob = await token("synthetic-bob");
  guardian = await token(qaGuardian);
});

after(async () => {
  await mf?.dispose();
});

async function request(
  path,
  { auth, method = "GET", body, idempotency, metric, from = origin, worker } = {},
) {
  const headers = { "Content-Type": "application/json" };
  if (from) headers.Origin = from;
  if (auth) headers.Authorization = "Bearer " + auth;
  if (idempotency) headers["Idempotency-Key"] = idempotency;
  if (metric) headers["X-QA-Request"] = metric;
  const dispatch = worker ? worker.fetch.bind(worker) : mf.dispatchFetch.bind(mf);
  const response = await dispatch(api + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: response.status,
    headers: response.headers,
    data: response.status === 204 ? null : await response.json(),
  };
}

const openCheckout = (sku, idempotency, auth = guardian, metric) =>
  request("/v1/checkout", { method: "POST", auth, idempotency, metric, body: { sku } });
async function pair(uid) {
  await db
    .prepare(
      `INSERT INTO qa_guardian_pairs (recipient_uid, guardian_uid) VALUES (?, ?)
    ON CONFLICT(recipient_uid) DO NOTHING`,
    )
    .bind(uid, qaGuardian)
    .run();
}
async function checkout(sku, idempotency = randomUUID(), auth = alice, metric) {
  const uid = decodeJwt(auth).sub;
  const amount = {
    head_prism: 1500,
    body_prism: 1500,
    armor_prism: 2000,
    costume_prism: 2000,
    effect_prism: 1000,
    shoes_prism: 1500,
    weapon_prism: 1000,
  }[sku];
  await pair(uid);
  await db
    .prepare(
      `INSERT INTO guardian_consents
    (consent_id, recipient_uid, guardian_uid, sku, amount_idr, terms_version, expires_at, approved_at)
    VALUES (?, ?, ?, ?, ?, 'sandbox-14c-v1', ?, ?)
    ON CONFLICT(consent_id) DO NOTHING`,
    )
    .bind(idempotency, uid, qaGuardian, sku, amount, Date.now() + 3600000, Date.now())
    .run();
  return openCheckout(sku, idempotency, guardian, metric);
}
const inventory = async (auth = alice, metric) =>
  (await request("/v1/entitlements", { auth, metric })).data.skus;
const order = (id, auth = alice) => request("/v1/orders/" + id, { auth });
const webhook = (id, fields = {}, metric) => {
  const tx = { ...fakeMidtrans.get(id), ...fields };
  tx.signature_key ??= createHash("sha512")
    .update(tx.order_id + tx.status_code + tx.gross_amount + notificationKey)
    .digest("hex");
  return request("/v1/webhooks/midtrans", { method: "POST", body: tx, from: null, metric });
};

test("avatar QA outfit is UID-scoped, atomic and revoked on refund", async () => {
  const owner = await token("synthetic-avatar-owner");
  const worker = await mf.getWorker("avatar");
  async function settle(sku, amount) {
    const id = "mv14-" + randomUUID().replaceAll("-", "");
    await db
      .prepare(
        "INSERT INTO orders (order_id, uid, sku, idempotency_key, amount_idr) VALUES (?, ?, ?, ?, ?)",
      )
      .bind(id, "synthetic-avatar-owner", sku, id, amount)
      .run();
    await db.prepare("UPDATE orders SET state = 'settled' WHERE order_id = ?").bind(id).run();
    return id;
  }
  const path = "/v1/avatar-outfit";
  const outfit = (auth) => request(path, { auth, worker });
  const equip = (auth, body) => request(path, { auth, body, method: "POST", worker });
  assert.equal((await request(path, { auth: owner })).status, 404);
  assert.equal(
    (
      await request("/v1/checkout", {
        auth: owner,
        worker,
        body: { sku: "head_prism" },
        method: "POST",
        idempotency: randomUUID(),
      })
    ).status,
    403,
  );
  const id = await settle("armor_prism", 2000);
  await settle("costume_prism", 2000);
  assert.equal((await outfit()).status, 401);
  assert.equal((await equip(bob, { armor: "armor_prism" })).status, 403);
  assert.equal((await equip(owner, { uid: "synthetic-bob" })).status, 400);
  assert.equal((await equip(owner, { head: "armor_prism" })).status, 400);
  assert.equal((await equip(owner, { armor: "armor_free" })).status, 400);
  assert.equal(
    (await equip(owner, { armor: "armor_prism", costume: "costume_prism" })).status,
    400,
  );
  assert.equal((await equip(owner, { armor: "armor_prism" })).status, 204);
  assert.equal((await equip(owner, { armor: "armor_prism", head: "head_prism" })).status, 403);
  assert.deepEqual((await outfit(owner)).data.look, { armor: "armor_prism" });
  assert.deepEqual((await outfit(bob)).data, { skus: [], look: {} });
  await db.prepare("UPDATE orders SET state = 'refunded' WHERE order_id = ?").bind(id).run();
  assert.equal((await equip(owner, { armor: "armor_prism" })).status, 403);
  assert.deepEqual((await outfit(owner)).data, { skus: ["costume_prism"], look: {} });
  await settle("armor_prism", 2000);
  assert.deepEqual((await outfit(owner)).data.look, {});
  assert.equal((await equip(owner, { costume: "costume_prism" })).status, 204);
  assert.equal((await equip(owner, {})).status, 204);
  assert.deepEqual((await outfit(owner)).data.look, {});
});

test("token validation and isolation between users and products", async () => {
  const expired = await token("expired", { exp: 1 });
  const wrongProject = await token("wrong-audience", { aud: "other" });
  const futureAuth = await token("future-auth", { auth_time: Math.floor(Date.now() / 1000) + 500 });
  const { privateKey: otherKey } = await generateKeyPair("RS256");
  const wrongSignature = await token("bad-signature", {}, otherKey);
  const unsigned = new UnsecuredJWT({ sub: "synthetic-alice", aud: project }).encode();
  for (const auth of [
    undefined,
    "invalid",
    expired,
    wrongProject,
    wrongSignature,
    futureAuth,
    unsigned,
  ]) {
    assert.equal((await request("/v1/entitlements", { auth })).status, 401);
  }
  assert.equal(
    (await request("/v1/entitlements", { auth: alice, from: "https://other.example.test" })).status,
    403,
  );
  assert.equal((await request("/v1/roster", { auth: alice })).status, 404);
  assert.equal((await request("/v1/grades", { auth: alice })).status, 404);
  assert.equal(
    (await request("/v1/consents", { auth: alice, method: "POST", body: { sku: "head_free" } }))
      .status,
    400,
  );
  const tampered = await request("/v1/checkout", {
    auth: alice,
    method: "POST",
    idempotency: randomUUID(),
    body: { sku: "head_prism", amountIdr: 1 },
  });
  assert.equal(tampered.status, 400);
  assert.equal(charges, 0);
});

test("guardians and prices are verified server-side, with expiry and revocation", async (t) => {
  const beforeCharges = charges;
  const sku = "mount_prism";
  const submit = (auth = alice) => request("/v1/consents", { method: "POST", auth, body: { sku } });
  assert.equal((await submit(bob)).status, 403);
  await pair("synthetic-alice");
  const submissions = await Promise.all(Array.from({ length: 5 }, () => submit()));
  const consent = submissions[0].data;
  assert.ok(submissions.every((response) => response.data.consentId === consent.consentId));
  assert.equal(consent.status, "requested");
  assert.equal(consent.amountIdr, 2000);
  assert.equal((await submit()).data.consentId, consent.consentId);
  const decide = (id, action, auth = guardian, amount = consent.amountIdr) =>
    request(`/v1/consents/${id}/${action}`, {
      method: "POST",
      auth,
      body: { sku, amountIdr: amount, termsVersion: consent.termsVersion },
    });
  assert.equal((await openCheckout(sku, consent.consentId)).status, 403);
  assert.equal((await decide(consent.consentId, "approve", alice)).status, 409);
  assert.equal((await decide(consent.consentId, "approve", bob)).status, 409);
  assert.equal((await decide(consent.consentId, "approve", guardian, 1)).status, 409);
  assert.equal((await decide(consent.consentId, "approve")).data.status, "approved");
  assert.equal((await openCheckout(sku, consent.consentId, alice)).status, 403);
  assert.equal((await decide(consent.consentId, "revoke")).data.status, "revoked");
  assert.equal((await openCheckout(sku, consent.consentId)).status, 403);

  const expired = (await submit()).data.consentId;
  assert.equal((await decide(expired, "approve")).status, 200);
  await db
    .prepare("UPDATE guardian_consents SET expires_at = 0 WHERE consent_id = ?")
    .bind(expired)
    .run();
  assert.equal((await openCheckout(sku, expired)).status, 409);
  assert.equal(charges, beforeCharges);

  const disabled = new Miniflare(
    convertV4MiniflareOptions(
      workerOptions({
        bindings: { FIREBASE_PROJECT_ID: "school-pilot", PAYMENTS_SANDBOX_ENABLED: "true" },
      }),
    ),
  );
  t.after(() => disabled.dispose());
  assert.equal((await disabled.dispatchFetch(api + "/v1/entitlements")).status, 404);

  const fresh = (await submit()).data.consentId;
  assert.equal((await decide(fresh, "approve")).status, 200);
  const paid = await openCheckout(sku, fresh);
  assert.equal(paid.data.state, "pending");
  assert.equal((await openCheckout(sku, fresh)).data.orderId, paid.data.orderId);
  assert.equal((await decide(fresh, "revoke")).status, 409);
  const recipientList = await request("/v1/consents", { auth: alice });
  assert.equal(recipientList.data.consents.find((entry) => entry.consentId === fresh).qrUrl, null);
  const guardianList = await request("/v1/consents", { auth: guardian });
  assert.ok(guardianList.data.consents.find((entry) => entry.consentId === fresh).qrUrl);
  assert.equal(charges, beforeCharges + 1);
});

test("successful checkout, concurrent duplicates, and ownership", async () => {
  const idempotency = randomUUID();
  const previousCharges = charges;
  const responses = await Promise.all(
    Array.from({ length: 6 }, () => checkout("head_prism", idempotency)),
  );
  assert.ok(responses.every(({ status }) => status === 200 || status === 202));
  const id = responses[0].data.orderId;
  for (const response of responses) assert.equal(response.data.orderId, id);
  assert.equal(charges - previousCharges, 1);
  const pending = await order(id, guardian);
  assert.equal(pending.data.state, "pending");
  assert.equal(pending.data.amountIdr, 1500);
  assert.ok(pending.data.qrUrl.startsWith(sandbox + "/v2/qris/"));
  assert.equal((await order(id, bob)).status, 404);
  assert.equal((await order(id)).data.qrUrl, null);
  assert.equal((await checkout("head_prism")).data.error, "checkout_in_progress");
  assert.equal((await checkout("shoes_prism", idempotency)).data.error, "idempotency_key_reused");
  assert.deepEqual(await inventory(), []);

  fakeMidtrans.get(id).transaction_status = "settlement";
  fakeMidtrans.get(id).status_code = "200";
  const replies = await Promise.all(Array.from({ length: 6 }, () => webhook(id)));
  assert.ok(replies.every(({ status }) => status === 200));
  assert.equal((await order(id)).data.state, "settled");
  assert.deepEqual(await inventory(), ["head_prism"]);
  assert.deepEqual(await inventory(bob), []);
  assert.equal((await checkout("head_prism")).data.error, "already_owned");
  assert.equal(charges - previousCharges, 1);
  assert.equal(await db.prepare("SELECT COUNT(*) AS total FROM entitlements").first("total"), 1);
  assert.equal((await webhook(id, { transaction_status: "pending" })).status, 200);
  assert.equal((await order(id)).data.state, "settled");
});

test("deny and expiry never grant a cosmetic; authenticated refresh reconciles missed notifications", async () => {
  for (const [sku, remote, expected] of [
    ["body_prism", "deny", "failed"],
    ["armor_prism", "expire", "expired"],
  ]) {
    const {
      data: { orderId: id },
    } = await checkout(sku);
    fakeMidtrans.get(id).transaction_status = remote;
    const refreshed = await request("/v1/orders/" + id + "/refresh", {
      method: "POST",
      auth: alice,
    });
    assert.equal(refreshed.data.state, expected);
    assert.equal(refreshed.data.qrUrl, null);
    assert.equal((await checkout(sku)).status, 200);
  }
  assert.deepEqual(await inventory(), ["head_prism"]);
});

test("webhook fails closed when only the API Server Key is configured", async (t) => {
  const options = workerOptions();
  delete options.bindings.MIDTRANS_SIGNATURE_SECRET_KEY;
  const isolated = new Miniflare(convertV4MiniflareOptions(options));
  t.after(() => isolated.dispose());
  const response = await isolated.dispatchFetch(api + "/v1/webhooks/midtrans", {
    method: "POST",
    body: "{}",
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "sandbox_signature_unconfigured");
});

test("webhook signature, stored amount, and authoritative provider fields", async () => {
  const {
    data: { orderId: id },
  } = await checkout("costume_prism");
  const beforeInventory = await inventory();
  const calls = statusQueries;
  assert.equal((await webhook(id, { signature_key: "0".repeat(128) })).status, 401);
  assert.equal((await webhook(id, { gross_amount: "1.00" })).data.error, "amount_mismatch");
  assert.equal(statusQueries, calls);

  // The status field on a notification is outside its signature.
  assert.equal((await webhook(id, { transaction_status: "settlement" })).status, 200);
  assert.equal((await order(id)).data.state, "pending");

  const tx = fakeMidtrans.get(id);
  Object.assign(tx, { transaction_status: "settlement", status_code: "200", gross_amount: "1.00" });
  assert.equal((await webhook(id, { gross_amount: "2000.00" })).status, 409);
  for (const [field, value] of [
    ["payment_type", "credit_card"],
    ["currency", "USD"],
    ["fraud_status", "challenge"],
    ["transaction_id", randomUUID()],
    ["order_id", "different-order"],
  ]) {
    tx.gross_amount = "2000.00";
    const previous = tx[field];
    tx[field] = value;
    assert.equal((await webhook(id, { [field]: previous })).status, 409);
    tx[field] = previous;
  }
  assert.deepEqual(await inventory(), beforeInventory);
  assert.equal((await webhook(id)).status, 200);
  assert.deepEqual(await inventory(), [...beforeInventory, "costume_prism"].sort());
  tx.transaction_status = "refund";
  assert.equal((await webhook(id)).status, 200);
  assert.equal((await order(id)).data.state, "refunded");
  assert.deepEqual(await inventory(), beforeInventory);
});

test("retries a lost provider response without charging again", async () => {
  const idempotency = randomUUID();
  const previousCharges = charges;
  lostResponse = true;
  assert.equal((await checkout("effect_prism", idempotency)).status, 502);
  assert.equal((await checkout("effect_prism", idempotency)).status, 202);
  await db
    .prepare("UPDATE orders SET charge_after = 0 WHERE idempotency_key = ?")
    .bind(idempotency)
    .run();
  assert.equal((await checkout("effect_prism", idempotency)).data.state, "pending");
  assert.equal(charges - previousCharges, 1);
});

test("accepts real demo Auth emulator tokens on loopback only", async (t) => {
  const demo = "demo-mathverse-payments";
  const authHost = "http://127.0.0.1:9199";
  const lookup = `${authHost}/identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo-payments`;
  const signup = await fetch(
    `${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-payments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "qa-" + randomUUID() + "@example.test",
        password: "local-fixture-password",
        returnSecureToken: true,
      }),
    },
  );
  assert.equal(signup.status, 200);
  const { idToken, localId } = await signup.json();
  const local = new Miniflare(
    convertV4MiniflareOptions(
      workerOptions({
        bindings: {
          APP_ORIGIN: origin,
          FIREBASE_PROJECT_ID: demo,
          FIREBASE_AUTH_MODE: "emulator",
          PAYMENTS_SANDBOX_ENABLED: "true",
        },
        outboundService: async (req) => {
          assert.equal(req.url, lookup);
          const result = await fetch(lookup, {
            method: "POST",
            headers: req.headers,
            body: await req.text(),
          });
          return new WorkerResponse(await result.text(), { status: result.status });
        },
      }),
    ),
  );
  t.after(() => local.dispose());
  const localDb = await local.getD1Database("DB");
  await migrate(localDb);
  const getLocal = (host, auth) =>
    local.dispatchFetch(host + "/v1/entitlements", {
      headers: { Authorization: "Bearer " + auth },
    });
  const result = await getLocal("http://127.0.0.1:8787", idToken);
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { skus: [] });
  assert.equal((await getLocal(api, idToken)).status, 401);

  const now = Math.floor(Date.now() / 1000);
  const missingAccount = new UnsecuredJWT({
    sub: localId + "-missing",
    aud: demo,
    iss: `https://securetoken.google.com/${demo}`,
    iat: now,
    exp: now + 1800,
    auth_time: now,
    firebase: { sign_in_provider: "password" },
  }).encode();
  assert.equal((await getLocal("http://127.0.0.1:8787", missingAccount)).status, 401);
});

const PROFILE_SAMPLE_US = 100;

async function openProfiler(t) {
  const inspector = await mf.getInspectorURL();
  inspector.protocol = "http:";
  const targets = await (await fetch(new URL("/json/list", inspector))).json();
  const target = targets.find(({ id }) => id === "core:user:payments");
  assert.ok(target, "Payment isolate missing from the local inspector");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  t.after(() => socket.close());
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let serial = 0;
  const send = (method, params) =>
    new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => {
        socket.removeEventListener("message", onMessage);
        reject(new Error("Profiler response timed out"));
      }, 3000);
      function onMessage({ data }) {
        const reply = JSON.parse(data);
        if (reply.id !== id) return;
        clearTimeout(timer);
        socket.removeEventListener("message", onMessage);
        if (reply.error) reject(new Error(reply.error.message));
        else resolve(reply.result);
      }
      socket.addEventListener("message", onMessage);
      socket.send(JSON.stringify({ id, method, params }));
    });
  await send("Profiler.enable");
  await send("Profiler.setSamplingInterval", { interval: PROFILE_SAMPLE_US });
  return send;
}

function sampledWorkerMs(profile) {
  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const parents = new Map(
    profile.nodes.flatMap((node) => (node.children ?? []).map((id) => [id, node.id])),
  );
  function inWorkerBundle(id) {
    for (let current = id; current !== undefined; current = parents.get(current)) {
      if (
        nodes.get(current)?.callFrame.url.endsWith("/index.js") ||
        nodes.get(current)?.callFrame.url === "index.js"
      )
        return true;
    }
    return false;
  }
  return (profile.samples.filter(inWorkerBundle).length * PROFILE_SAMPLE_US) / 1000;
}
function readWorkerdCpu() {
  if (process.platform !== "win32" || process.env.PAYMENTS_MEASURE_PROCESS_CPU !== "1") return null;
  const output = execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `
    $workers = @(Get-CimInstance Win32_Process -Filter "ParentProcessId = ${process.pid} AND Name = 'workerd.exe'")
    if ($workers.Count -ne 1) { exit 1 }
    $workerId = $workers[0].ProcessId
    (Get-Process -Id $workerId).TotalProcessorTime.TotalMilliseconds.ToString(
      [System.Globalization.CultureInfo]::InvariantCulture
    )
  `,
    ],
    { encoding: "utf8" },
  ).trim();
  assert.match(output, /^\d+(?:\.\d+)?$/);
  return Number(output);
}

test("measure local Worker CPU across checkout, webhook, and inventory", async (t) => {
  const runs = 30;
  const accounts = await Promise.all(Array.from({ length: runs }, (_, i) => token("cpu-" + i)));
  const orders = [];
  const readProfile = await openProfiler(t);
  const batches = {
    checkout: async (i, metric) => {
      const { data } = await checkout("weapon_prism", randomUUID(), accounts[i], metric);
      assert.equal(data.state, "pending");
      orders.push(data.orderId);
      Object.assign(fakeMidtrans.get(data.orderId), {
        transaction_status: "settlement",
        status_code: "200",
      });
    },
    webhook: async (i, metric) => {
      assert.equal((await webhook(orders[i], {}, metric)).status, 200);
    },
    inventory: async (i, metric) => {
      assert.deepEqual(await inventory(accounts[i], metric), ["weapon_prism"]);
    },
  };
  for (const [path, run] of Object.entries(batches)) {
    const start = readWorkerdCpu();
    await readProfile("Profiler.start");
    for (let i = 0; i < runs; i++) await run(i, path + "-" + i);
    const { profile } = await readProfile("Profiler.stop");
    const sampled = sampledWorkerMs(profile) / runs;
    const end = readWorkerdCpu();
    t.diagnostic(
      `${path}: sampled handler JavaScript mean=${sampled.toFixed(2)} ms/request, n=${runs}`,
    );
    assert.ok(sampled > 0 && sampled < 10);
    if (start !== null && end !== null) {
      const mean = (end - start) / runs;
      t.diagnostic(`${path}: whole emulator process CPU mean=${mean.toFixed(2)} ms/request`);
    }
  }
  const captured = (path) =>
    timings.filter(({ id }) => id?.startsWith(path + "-")).map(({ cpu }) => cpu);
  for (
    let i = 0;
    i < 50 && Object.keys(batches).some((path) => captured(path).length < runs);
    i++
  ) {
    await delay(20);
  }
  for (const path of Object.keys(batches)) {
    const samples = captured(path).sort((a, b) => a - b);
    assert.equal(samples.length, runs);
    assert.ok(samples.every((cpu) => Number.isFinite(cpu) && cpu >= 0));
    const max = samples.at(-1);
    if (max === 0) {
      t.diagnostic(`${path}: n=${runs}, local tail reported 0 for all CPU samples`);
    } else {
      t.diagnostic(`${path}: n=${runs}, tail p95=${samples[28]} ms, max=${max} ms`);
      assert.ok(max < 10, `${path} exceeded the Workers Free CPU budget in local tail`);
    }
  }
});

test("adult QA restricts checkout and webhook entitlement to the configured signed UID", async (t) => {
  const uid = "adult-sandbox-only";
  const adult = await token(uid);
  const forbidden = await token("adult-sandbox-other");
  const options = workerOptions();
  const notificationUrl =
    "https://mathverse-payments-qa-phase14c.example.workers.dev/v1/webhooks/midtrans";
  Object.assign(options.bindings, {
    FIREBASE_AUTH_MODE: "signed",
    PAYMENTS_QA_ADULT_UID: uid,
    PAYMENTS_QA_WEBHOOK_URL: notificationUrl,
    PAYMENTS_QA_EXPIRES_AT: String(Date.now() + 90_000),
  });
  const qaProvider = (req) => {
    if (req.method === "POST" && new URL(req.url).pathname === "/v2/charge") {
      assert.equal(req.headers.get("X-Override-Notification"), notificationUrl);
    }
    return provider(req);
  };
  const isolated = new Miniflare(
    convertV4MiniflareOptions({ ...options, outboundService: qaProvider }),
  );
  t.after(() => isolated.dispose());
  const db = await isolated.getD1Database("DB");
  await migrate(db);
  const retry = randomUUID();
  const dispatch = (path, bearer, body, idempotencyKey) =>
    isolated.dispatchFetch(api + path, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  assert.equal((await dispatch("/v1/entitlements", forbidden)).status, 403);
  assert.equal(
    (await dispatch("/v1/checkout", forbidden, { sku: "head_prism" }, retry)).status,
    403,
  );
  assert.equal((await dispatch("/v1/consents", adult, { sku: "head_prism" })).status, 404);
  const reserved = "mv14-" + randomUUID().replaceAll("-", "");
  await db
    .prepare(
      `
    INSERT INTO orders (order_id, uid, sku, idempotency_key, amount_idr)
    VALUES (?, ?, 'head_prism', ?, 1500)
  `,
    )
    .bind(reserved, uid, "adult-" + retry)
    .run();
  const before = charges;
  const first = await dispatch("/v1/checkout", adult, { sku: "head_prism" }, retry);
  assert.equal(first.status, 200);
  const { orderId, amountIdr, qrUrl } = await first.json();
  assert.equal(orderId, reserved);
  assert.equal(amountIdr, 1500);
  assert.ok(qrUrl);
  const again = await dispatch("/v1/checkout", adult, { sku: "head_prism" }, retry);
  assert.equal((await again.json()).orderId, orderId);
  assert.equal(charges, before + 1);
  const list = await (await dispatch("/v1/consents", adult)).json();
  assert.equal(list.consents[0].consentId, retry);
  assert.equal((await dispatch("/v1/orders/" + orderId, adult)).status, 200);
  const skus = async () => (await (await dispatch("/v1/entitlements", adult)).json()).skus;
  assert.deepEqual(await skus(), []);
  const payment = fakeMidtrans.get(orderId);
  const notify = () =>
    dispatch("/v1/webhooks/midtrans", null, {
      ...payment,
      signature_key: createHash("sha512")
        .update(orderId + payment.status_code + payment.gross_amount + notificationKey)
        .digest("hex"),
    });
  Object.assign(payment, { transaction_status: "settlement", status_code: "200" });
  assert.deepEqual(
    (await Promise.all([notify(), notify()])).map((r) => r.status),
    [200, 200],
  );
  assert.deepEqual(await skus(), ["head_prism"]);
  assert.equal(await db.prepare("SELECT count(*) AS n FROM entitlements").first("n"), 1);
  payment.transaction_status = "refund";
  assert.equal((await notify()).status, 200);
  assert.deepEqual(await skus(), []);
});
