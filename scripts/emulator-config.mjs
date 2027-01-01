import process from "node:process";
import { readFileSync, writeFileSync } from "node:fs";

// Same rules as Hosting. Keep CLI tests, browser acceptance and normal development independent.
const config = JSON.parse(readFileSync("firebase.json", "utf8"));
const test = process.argv[2] === "rules";
const offset = test ? 11000 : 10000;
for (const item of Object.values(config.emulators)) {
  if (item.port) item.port += offset;
  if (item.websocketPort) item.websocketPort += offset;
}
writeFileSync(
  test ? "firebase.rules-test.json" : "firebase.candidate.json",
  JSON.stringify(config, null, 2),
);
