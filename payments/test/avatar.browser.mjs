import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { convertV4MiniflareOptions, Miniflare, Response as WorkerResponse } from "miniflare";

const HOSTING = "http://127.0.0.1:5100";
const AUTH = "http://127.0.0.1:9199";
const API = "http://127.0.0.1:8787";
const MIDTRANS = "https://api.sandbox.midtrans.com";
const demoProject = "demo-mathverse-payments";
const sku = "head_prism";
const amount = 1500;
const key = "SB-Mid-server-" + randomUUID();
const notificationKey = randomUUID();
const password = randomUUID();
const browserRequire = createRequire(
  new URL("../.cloudflare/browser-qa/package.json", import.meta.url),
);
const { chromium } = browserRequire("playwright-core");
let transaction;
let charges = 0;

function authUrl(action) {
  return `${AUTH}/identitytoolkit.googleapis.com/v1/accounts:${action}?key=demo-payments`;
}

async function account(role) {
  const email = `${role}-${randomUUID()}@example.test`;
  const response = await fetch(authUrl("signUp"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  assert.equal(response.status, 200, "Synthetic Auth sign-up failed");
  const { localId, idToken } = await response.json();
  return { uid: localId, email, idToken };
}

async function outbound(request) {
  if (request.url === authUrl("lookup")) {
    const response = await fetch(authUrl("lookup"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    });
    return new WorkerResponse(await response.text(), { status: response.status });
  }

  const endpoint = new URL(request.url);
  if (
    endpoint.origin !== MIDTRANS ||
    request.headers.get("Authorization") !== "Basic " + btoa(key + ":")
  ) {
    return WorkerResponse.json({}, { status: 403 });
  }
  if (request.method === "POST" && endpoint.pathname === "/v2/charge") {
    const body = await request.json();
    assert.equal(body.payment_type, "qris");
    assert.equal(body.transaction_details.gross_amount, amount);
    assert.equal(charges++, 0, "Duplicate charge");
    transaction = {
      order_id: body.transaction_details.order_id,
      transaction_id: randomUUID(),
      payment_type: "qris",
      status_code: "201",
      transaction_status: "pending",
      currency: "IDR",
      fraud_status: "accept",
      gross_amount: amount + ".00",
    };
    return WorkerResponse.json(transaction);
  }
  if (request.method === "GET" && endpoint.pathname === `/v2/${transaction?.order_id}/status`) {
    return WorkerResponse.json(transaction);
  }
  return WorkerResponse.json({ status_code: "404" }, { status: 404 });
}

async function notify(payload, signingKey = notificationKey) {
  const signature = createHash("sha512")
    .update(payload.order_id + payload.status_code + payload.gross_amount + signingKey)
    .digest("hex");
  const response = await fetch(API + "/v1/webhooks/midtrans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, signature_key: signature }),
  });
  await response.body?.cancel();
  return response.status;
}

async function inventory({ idToken }) {
  const response = await fetch(API + "/v1/entitlements", {
    headers: { Authorization: "Bearer " + idToken },
  });
  assert.equal(response.status, 200);
  return (await response.json()).skus;
}

async function migrate(db) {
  for (const file of ["0001_payments", "0002_guardian_consent"]) {
    const sql = await readFile(new URL(`../migrations/${file}.sql`, import.meta.url), "utf8");
    await db.batch(
      sql
        .trim()
        .split(/;\r?\n(?:\r?\n)*(?=CREATE |ALTER )/)
        .map((statement) => db.prepare(statement)),
    );
  }
}

async function openShop(browser, user) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route(MIDTRANS + "/**", (route) => route.fulfill({ status: 204 }));
  await page.goto(HOSTING);
  await page.getByLabel("Email akun QA").fill(user.email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByRole("heading", { name: "Creator Shop", exact: true }).waitFor();
  return page;
}

function card(page) {
  return page.locator(".showroom article").filter({
    has: page.getByRole("heading", { name: "Mahkota Prisma", exact: true }),
  });
}

async function screenshotAvatar(page) {
  const pixels = await page.locator("canvas[aria-label='Pratinjau avatar 3D']").screenshot();
  return createHash("sha256").update(pixels).digest("hex");
}

const mf = new Miniflare(
  convertV4MiniflareOptions({
    host: "127.0.0.1",
    port: 8787,
    modules: true,
    scriptPath: fileURLToPath(
      new URL("../.cloudflare/output/v1/workers/default/bundle/index.js", import.meta.url),
    ),
    compatibilityDate: "2026-12-29",
    d1Databases: { DB: "finishing-avatar-memory" },
    bindings: {
      APP_ORIGIN: HOSTING,
      FIREBASE_PROJECT_ID: demoProject,
      FIREBASE_AUTH_MODE: "emulator",
      PAYMENTS_SANDBOX_ENABLED: "true",
      MIDTRANS_SERVER_KEY: key,
      MIDTRANS_SIGNATURE_SECRET_KEY: notificationKey,
    },
    outboundService: outbound,
  }),
);
let browser;
try {
  const db = await mf.getD1Database("DB");
  await migrate(db);
  const [recipient, guardian] = await Promise.all([account("recipient"), account("guardian")]);
  await db
    .prepare("INSERT INTO qa_guardian_pairs (recipient_uid, guardian_uid) VALUES (?, ?)")
    .bind(recipient.uid, guardian.uid)
    .run();

  browser = await chromium.launch({
    executablePath:
      process.env.PAYMENTS_QA_BROWSER_PATH ??
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const childPage = await openShop(browser, recipient);
  const adultPage = await openShop(browser, guardian);

  await childPage.evaluate(
    ({ uid, sku }) => {
      localStorage.setItem("mathverse-payments-look:" + uid, JSON.stringify({ head: sku }));
    },
    { uid: recipient.uid, sku },
  );
  await childPage.reload();
  await card(childPage).getByRole("button", { name: "Minta persetujuan wali" }).waitFor();
  const unauthorized = await screenshotAvatar(childPage);
  await card(childPage).getByRole("button", { name: "Coba", exact: true }).click();
  await childPage.getByRole("button", { name: "Akhiri pratinjau" }).waitFor();
  assert.notEqual(
    await screenshotAvatar(childPage),
    unauthorized,
    "Unowned cosmetic was already equipped",
  );
  await childPage.getByRole("button", { name: "Akhiri pratinjau" }).click();

  await card(childPage).getByRole("button", { name: "Minta persetujuan wali" }).click();
  await childPage.getByText("Menunggu persetujuan wali", { exact: true }).waitFor();
  await adultPage.getByRole("button", { name: "Muat ulang" }).click();
  await adultPage.getByRole("button", { name: "Setujui untuk Sandbox" }).click();
  const checkout = adultPage.waitForRequest(
    (request) => request.method() === "POST" && request.url() === API + "/v1/checkout",
  );
  await adultPage.getByRole("button", { name: "Buat QRIS Sandbox" }).click();
  await adultPage.getByText("Menunggu pembayaran Sandbox", { exact: true }).waitFor();
  const retryKey = (await checkout).headers()["idempotency-key"];
  assert.ok(retryKey, "Checkout is missing its consent retry key");
  const retries = await Promise.all(
    Array.from({ length: 2 }, () =>
      fetch(API + "/v1/checkout", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + guardian.idToken,
          "Content-Type": "application/json",
          "Idempotency-Key": retryKey,
        },
        body: JSON.stringify({ sku }),
      }),
    ),
  );
  for (const retry of retries) {
    assert.equal(retry.status, 200);
    assert.equal((await retry.json()).orderId, transaction.order_id);
  }
  assert.equal(charges, 1);

  transaction = { ...transaction, transaction_status: "settlement", status_code: "200" };
  assert.equal(await notify(transaction, key), 401, "API Server Key accepted as webhook secret");
  assert.equal(await notify({ ...transaction, gross_amount: "1.00" }), 409);
  assert.deepEqual(await inventory(recipient), []);
  assert.deepEqual(await Promise.all([notify(transaction), notify(transaction)]), [200, 200]);
  assert.deepEqual(await inventory(recipient), [sku]);
  assert.deepEqual(await inventory(guardian), []);
  assert.equal(await db.prepare("SELECT count(*) AS n FROM entitlements").first("n"), 1);

  await childPage.evaluate(
    (uid) => localStorage.removeItem("mathverse-payments-look:" + uid),
    recipient.uid,
  );
  await childPage.reload();
  await card(childPage).getByRole("button", { name: "Pakai", exact: true }).waitFor();
  const beforeEquip = await screenshotAvatar(childPage);
  await card(childPage).getByRole("button", { name: "Pakai", exact: true }).click();
  await card(childPage).getByRole("button", { name: "Lepas", exact: true }).waitFor();
  const equipped = await screenshotAvatar(childPage);
  assert.notEqual(equipped, beforeEquip, "Paid head item did not render");

  await childPage.reload();
  await childPage.getByRole("button", { name: "Inventaris", exact: true }).click();
  await card(childPage).getByRole("button", { name: "Lepas", exact: true }).waitFor();
  const equippedAfterReload = await screenshotAvatar(childPage);
  await card(childPage).getByRole("button", { name: "Lepas", exact: true }).click();
  await card(childPage).getByRole("button", { name: "Pakai", exact: true }).waitFor();
  assert.notEqual(
    await screenshotAvatar(childPage),
    equippedAfterReload,
    "Reloaded cosmetic was not rendered",
  );
  await card(childPage).getByRole("button", { name: "Pakai", exact: true }).click();
  await card(childPage).getByRole("button", { name: "Lepas", exact: true }).waitFor();

  transaction = { ...transaction, transaction_status: "refund" };
  assert.deepEqual(await Promise.all([notify(transaction), notify(transaction)]), [200, 200]);
  assert.deepEqual(await inventory(recipient), []);
  assert.equal(await db.prepare("SELECT count(*) AS n FROM entitlements").first("n"), 0);
  await childPage.reload();
  await card(childPage).getByRole("button", { name: "Minta persetujuan wali" }).waitFor();
  const refunded = await screenshotAvatar(childPage);
  await card(childPage).getByRole("button", { name: "Coba", exact: true }).click();
  await childPage.getByRole("button", { name: "Akhiri pratinjau" }).waitFor();
  assert.notEqual(
    await screenshotAvatar(childPage),
    refunded,
    "Refunded cosmetic was still equipped",
  );

  console.log(
    "PASS browser fixture: one SKU, guardian approval, one charge, invalid webhook and amount rejection, duplicate settlement, visible equip, reload and refund.",
  );
} finally {
  await browser?.close();
  await mf.dispose();
}
