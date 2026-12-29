import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => ({
  worker: {
    name: "mathverse-payments-sandbox",
    entrypoint,
    compatibilityDate: "2026-12-29",
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: { invocationLogs: false },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
    env: {
      DB: bindings.d1({
        name: "mathverse-payments-sandbox",
        id:
          mode === "development"
            ? "716cfba7-9791-4c2b-8ddf-1dd11205dc97"
            : process.env.PAYMENTS_D1_DATABASE_ID,
        dev: { remote: false },
      }),
      FIREBASE_PROJECT_ID: bindings.text(
        mode === "development"
          ? "demo-mathverse-payments"
          : (process.env.PAYMENTS_FIREBASE_PROJECT_ID ?? ""),
      ),
      FIREBASE_AUTH_MODE: bindings.text(mode === "development" ? "emulator" : "signed"),
      APP_ORIGIN: bindings.text(
        mode === "development" ? "http://127.0.0.1:5100" : (process.env.PAYMENTS_APP_ORIGIN ?? ""),
      ),
      MIDTRANS_SERVER_KEY: bindings.secret(),
    },
  },
}));
