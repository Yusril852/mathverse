import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const LOCAL_D1 = "716cfba7-9791-4c2b-8ddf-1dd11205dc97";
export default defineConfig(({ mode }) => {
  const local = mode === "development";
  const sandbox = mode === "sandbox-qa";
  const project = process.env.PAYMENTS_FIREBASE_PROJECT_ID ?? "";
  const origin = process.env.PAYMENTS_APP_ORIGIN ?? "";
  const d1Id = process.env.PAYMENTS_D1_DATABASE_ID ?? "";
  const notifyUrl = process.env.PAYMENTS_QA_WEBHOOK_URL ?? "";
  const expiresAt = process.env.PAYMENTS_QA_EXPIRES_AT ?? "";
  const adultUid = process.env.PAYMENTS_QA_ADULT_UID ?? "";
  if (
    sandbox &&
    (!/^https:\/\/mathverse-payments-qa-phase14c\.[a-z0-9-]+\.workers\.dev\/v1\/webhooks\/midtrans$/.test(
      notifyUrl,
    ) ||
      !/^\d{13}$/.test(expiresAt) ||
      !/^[A-Za-z0-9_-]{1,128}$/.test(adultUid) ||
      !/^mathverse-payments-qa(?:-[a-z0-9]+)?$/.test(project) ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(d1Id) ||
      d1Id === LOCAL_D1 ||
      !/^https:\/\/[a-z0-9.-]+(?::\d+)?$|^http:\/\/127\.0\.0\.1:5100$/.test(origin))
  ) {
    throw new Error("Sandbox QA requires its dedicated Firebase project, D1 ID and app origin.");
  }
  return {
    worker: {
      name: sandbox ? "mathverse-payments-qa-phase14c" : "mathverse-payments-sandbox",
      entrypoint,
      compatibilityDate: "2026-12-29",
      workersDev: sandbox,
      previewUrls: false,
      observability: {
        enabled: true,
        redactQueryString: true,
        logs: { invocationLogs: sandbox, headSamplingRate: sandbox ? 1 : 0.01 },
        traces: { enabled: true, headSamplingRate: 0.01 },
      },
      env: {
        DB: bindings.d1({
          name: sandbox ? "mathverse-payments-qa-phase14c" : "mathverse-payments-sandbox",
          id: local ? LOCAL_D1 : sandbox ? d1Id : undefined,
          dev: { remote: false },
        }),
        FIREBASE_PROJECT_ID: bindings.text(
          local ? "demo-mathverse-payments" : sandbox ? project : "",
        ),
        FIREBASE_AUTH_MODE: bindings.text(local ? "emulator" : "signed"),
        APP_ORIGIN: bindings.text(local ? "http://127.0.0.1:5100" : sandbox ? origin : ""),
        PAYMENTS_SANDBOX_ENABLED: bindings.text(
          (local || sandbox) && process.env.PAYMENTS_SANDBOX_ENABLED === "true" ? "true" : "false",
        ),
        PAYMENTS_QA_ADULT_UID: bindings.text(sandbox ? adultUid : ""),
        PAYMENTS_QA_EXPIRES_AT: bindings.text(sandbox ? expiresAt : ""),
        PAYMENTS_QA_WEBHOOK_URL: bindings.text(sandbox ? notifyUrl : ""),
        PAYMENTS_QA_AVATAR_ENABLED: bindings.text(
          (local || sandbox) && process.env.PAYMENTS_QA_AVATAR_ENABLED === "true"
            ? "true"
            : "false",
        ),
        MIDTRANS_SERVER_KEY: bindings.secret(),
        MIDTRANS_SIGNATURE_SECRET_KEY: bindings.secret(),
      },
    },
  };
});
