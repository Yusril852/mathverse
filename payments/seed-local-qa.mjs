import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const authHost = "http://127.0.0.1:9199";
const authProject = "demo-mathverse-payments";
const owner = await fetch(`${authHost}/emulator/v1/projects/${authProject}/config`);
if (!owner.ok) throw new Error("Start the dedicated Firebase Auth emulator first.");
await owner.body?.cancel();

async function account(email) {
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "qa-only-phase14c!", returnSecureToken: true }),
  };
  const request = (action) =>
    fetch(
      `${authHost}/identitytoolkit.googleapis.com/v1/accounts:${action}?key=demo-payments`,
      options,
    );
  let response = await request("signUp");
  if (response.status === 400 && (await response.json()).error?.message === "EMAIL_EXISTS") {
    response = await request("signInWithPassword");
  }
  if (!response.ok) throw new Error("Could not initialize a local QA account.");
  const { localId } = await response.json();
  if (typeof localId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(localId)) {
    throw new Error("Invalid UID from the Auth emulator.");
  }
  return localId;
}

const recipient = await account("recipient.qa@example.test");
const guardian = await account("guardian.qa@example.test");
if (recipient === guardian) throw new Error("QA identities must be different accounts.");
const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve("cf/package.json")), "bin", "cf");
const sql = `INSERT INTO qa_guardian_pairs (recipient_uid, guardian_uid)
VALUES ('${recipient}', '${guardian}') ON CONFLICT(recipient_uid) DO UPDATE
SET guardian_uid = excluded.guardian_uid, active = 1;`;
const result = spawnSync(
  process.execPath,
  [
    cli,
    "d1",
    "raw",
    "716cfba7-9791-4c2b-8ddf-1dd11205dc97",
    "--local",
    "--mode",
    "development",
    "--sql",
    sql,
  ],
  { stdio: "ignore" },
);
if (result.status !== 0)
  throw new Error("Could not seed local D1. Apply the local migrations first.");
console.log("Two synthetic QA users paired in local D1.");
