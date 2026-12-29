const { execFileSync, spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { parseArgs } = require("node:util");

const project = "mathverse-vii";
const candidate = "7cf342bea930ef7cab83f86764f414e374aa014e";
const expectedVersion = "801302028bea67be";
const previousVersion = "ec25f1da84f5d4e4";
const hashes = {
  "firestore.rules": "caa3f3635d15011e30760f8099d084261ce3af88381337053934f962e5c67cb8",
  "database.rules.json": "21f776cbc88a44b99d079847a256c31ad45cba7b13d955f2b4b87f0d735ea26b",
  "firestore.indexes.json": "e1db5f706eb2bcd6d9feed824262fd5f433fcfc124f6a5327ea3f8502c45122d",
};

class SafeError extends Error {}
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

function hostingVersionId(name) {
  return typeof name === "string"
    ? /^(?:projects\/mathverse-vii\/)?sites\/mathverse-vii\/versions\/([0-9a-f]{16})$/.exec(
        name,
      )?.[1]
    : undefined;
}

function* walkAssetFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walkAssetFiles(file);
    else if (entry.isFile()) yield file;
  }
}

function readCandidate(repo, name, candidateDir) {
  let bytes;
  try {
    bytes = candidateDir
      ? fs.readFileSync(path.join(candidateDir, name))
      : execFileSync("git", ["show", `${candidate}:${name}`], {
          cwd: repo,
          stdio: ["ignore", "pipe", "pipe"],
        });
  } catch {
    throw new SafeError(
      `Tidak dapat membaca ${name} dari ${candidateDir ? "folder kandidat" : "commit 7cf342b"}.`,
    );
  }
  if (sha256(bytes) !== hashes[name])
    throw new SafeError(`SHA-256 kandidat berbeda untuk ${name}.`);
  return bytes.toString("utf8");
}

function canonicalJson(value) {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalJson(value[key])]),
    );
  }
  return value;
}

function rulesReport(dir, name, live, local, normalize) {
  const a = path.join(dir, `${name}.live`);
  const b = path.join(dir, `${name}.candidate`);
  fs.writeFileSync(a, live, { flag: "wx" });
  fs.writeFileSync(b, local, { flag: "wx" });
  const liveNormalized = normalize(live);
  const localNormalized = normalize(local);
  const equal = liveNormalized === localNormalized;
  if (!equal) {
    const liveName = `${name}.live.normalized`;
    const localName = `${name}.candidate.normalized`;
    fs.writeFileSync(path.join(dir, liveName), liveNormalized, { flag: "wx" });
    fs.writeFileSync(path.join(dir, localName), localNormalized, { flag: "wx" });
    const diff = spawnSync(
      "git",
      [
        "diff",
        "--no-index",
        "--no-ext-diff",
        "--no-textconv",
        "--no-color",
        "--",
        liveName,
        localName,
      ],
      { cwd: dir },
    );
    if (diff.error || diff.status !== 1)
      throw new SafeError(`Gagal membuat diff lokal untuk ${name}.`);
    fs.writeFileSync(path.join(dir, `${name}.diff`), diff.stdout, { flag: "wx" });
  }
  return {
    status: equal ? "MATCH" : "DIFFERENT",
    liveSha256: sha256(live),
    candidateSha256: sha256(local),
    diffFile: equal ? null : `${name}.diff`,
  };
}

function indexSpec(index) {
  const fields = index.fields.map(({ fieldPath, order, arrayConfig, vectorConfig }) => {
    if (order) return { fieldPath, order };
    if (arrayConfig) return { fieldPath, arrayConfig };
    return { fieldPath, vectorConfig: canonicalJson(vectorConfig) };
  });
  const lastField = fields.at(-1);
  const precedingOrder = fields.slice(0, -1).findLast((field) => field.order)?.order ?? "ASCENDING";
  if (lastField?.fieldPath === "__name__" && lastField.order === precedingOrder) fields.pop();
  return JSON.stringify([
    index.collectionGroup,
    index.queryScope,
    index.apiScope ?? "ANY_API",
    fields,
  ]);
}

async function indexReport(get, required) {
  const endpoint = `/projects/${project}/databases/(default)/collectionGroups/-/indexes`;
  const prefix = `projects/${project}/databases/(default)/collectionGroups/`;
  const all = [];
  const seen = new Set();
  let pageToken;
  do {
    const page = await get(endpoint, pageToken ? { pageToken } : undefined);
    for (const index of page.indexes ?? []) {
      const pieces = index.name?.startsWith(prefix) && index.name.slice(prefix.length).split("/");
      if (pieces?.length !== 3 || pieces[1] !== "indexes" || !Array.isArray(index.fields)) {
        throw new SafeError("Format indeks Firestore dari API tidak dikenal.");
      }
      all.push({
        collectionGroup: pieces[0],
        id: pieces[2],
        state: index.state,
        queryScope: index.queryScope,
        apiScope: index.apiScope ?? "ANY_API",
        fields: index.fields,
      });
    }
    pageToken = page.nextPageToken;
    if (pageToken && seen.has(pageToken)) throw new SafeError("Token halaman indeks berulang.");
    seen.add(pageToken);
  } while (pageToken);
  all.sort(
    (a, b) => a.collectionGroup.localeCompare(b.collectionGroup) || a.id.localeCompare(b.id),
  );
  const candidateSpecs = new Set(required.map(indexSpec));
  const leaderboard = required.filter((index) => index.collectionGroup === "leaderboard");
  if (leaderboard.length !== 4)
    throw new SafeError("Kandidat tidak memuat empat indeks leaderboard.");
  return {
    leaderboard: leaderboard.map((index) => {
      const matching = all.filter((entry) => indexSpec(entry) === indexSpec(index));
      return {
        queryScope: index.queryScope,
        fields: index.fields,
        status: matching.some((entry) => entry.state === "READY")
          ? "READY"
          : matching.map((entry) => entry.state).join(", ") || "MISSING",
        liveIds: matching.map((entry) => entry.id),
      };
    }),
    all,
    extraLivePreserve: all.filter((entry) => !candidateSpecs.has(indexSpec(entry))),
  };
}

async function main() {
  if (process.argv[2] === "--assets" && process.argv.length === 3) {
    const count = [...walkAssetFiles(path.resolve("dist", "assets"))].length;
    console.log(JSON.stringify({ assetFiles: count }));
    return;
  }
  const { values } = parseArgs({ options: { "candidate-dir": { type: "string" } } });
  const repo = path.resolve(
    execFileSync("git", ["rev-parse", "--show-toplevel"], {
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    }).trim(),
  );
  const local = Object.fromEntries(
    Object.keys(hashes).map((name) => [name, readCandidate(repo, name, values["candidate-dir"])]),
  );
  const required = JSON.parse(local["firestore.indexes.json"]).indexes;
  const pilot = fs.readFileSync(path.join(repo, "pilot", "firestore.rules"), "utf8");
  const normalizeFirestore = (value) => value.replace(/\r\n/g, "\n").replace(/\n?$/, "\n");

  const { createRequire } = require("node:module");
  const localRequire = createRequire(path.join(repo, "package.json"));
  let cliRoot;
  try {
    cliRoot = path.dirname(localRequire.resolve("firebase-tools/package.json"));
  } catch {
    throw new SafeError("firebase-tools lokal belum tersedia. Jalankan npm.cmd ci di repo.");
  }
  const cli = (module) => require(path.join(cliRoot, "lib", module));
  cli("logger").logger.silent = true;
  const { Client } = cli("apiv2");
  const account = cli("auth").getProjectDefaultAccount(repo);
  if (!account?.tokens?.refresh_token)
    throw new SafeError("Sesi lokal Firebase CLI tidak ditemukan.");
  delete process.env.FIREBASE_TOKEN;
  try {
    await cli("requireAuth").requireAuth({ project, ...account });
  } catch {
    throw new SafeError("Sesi Firebase CLI gagal diautentikasi.");
  }
  const getter = (urlPrefix, apiVersion) => {
    const client = new Client({ urlPrefix, apiVersion });
    return async (resource, queryParams) => {
      const response = await client.get(resource, {
        queryParams,
        timeout: 30000,
        redirect: "error",
        resolveOnHTTPError: true,
        skipLog: { body: true, queryParams: true, resBody: true },
      });
      if (response.status !== 200) throw new SafeError(`HTTP ${response.status}`);
      return response.body;
    };
  };

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mathverse-firebase-live-"));
  // Kirim stdout saja. Path dan isi rules lengkap tetap di laptop.
  process.stderr.write(`Folder rules/diff lokal (jangan ditempel): ${dir}\n`);
  const rules = getter("https://firebaserules.googleapis.com", "v1");
  const rtdb = getter("https://mathverse-vii-default-rtdb.asia-southeast1.firebasedatabase.app");
  const firestore = getter("https://firestore.googleapis.com", "v1");
  const hosting = getter("https://firebasehosting.googleapis.com", "v1beta1");
  const report = { project, candidate, checkedAt: new Date().toISOString() };
  const checks = {
    firestoreRules: async () => {
      let releasePath = `/projects/${project}/releases/cloud.firestore/(default)`;
      let release;
      try {
        release = await rules(releasePath);
      } catch (error) {
        if (!(error instanceof SafeError) || error.message !== "HTTP 404") throw error;
        releasePath = `/projects/${project}/releases/cloud.firestore`;
        release = await rules(releasePath);
      }
      const name = release.rulesetName;
      if (!/^projects\/(?:mathverse-vii|[0-9]+)\/rulesets\/[a-zA-Z0-9_-]+$/.test(name)) {
        throw new SafeError("Nama ruleset Firestore dari release tidak dikenal.");
      }
      const ruleset = await rules(`/${name}`);
      const files = ruleset.source?.files;
      if (
        !Array.isArray(files) ||
        !files.length ||
        files.some((file) => typeof file.content !== "string")
      ) {
        throw new SafeError("Isi file rules Firestore aktif tidak ditemukan.");
      }
      const source =
        files.length === 1
          ? files[0].content
          : files.map((file, index) => `// File sumber ${index + 1}\n${file.content}`).join("\n\n");
      if (files.length > 1) {
        fs.writeFileSync(
          path.join(dir, "firestore.rules.live.source.json"),
          JSON.stringify(
            files.map(({ name, content }) => ({ name, content })),
            null,
            2,
          ),
          { flag: "wx" },
        );
      }
      return {
        release: releasePath.slice(1),
        ruleset: name,
        fileCount: files.length,
        ...rulesReport(
          dir,
          "firestore.rules",
          source,
          local["firestore.rules"],
          normalizeFirestore,
        ),
        pilot: rulesReport(dir, "firestore.rules.pilot", source, pilot, normalizeFirestore),
      };
    },
    rtdbRules: async () => {
      const live = await rtdb("/.settings/rules.json");
      if (!live?.rules || typeof live.rules !== "object")
        throw new SafeError("Format rules RTDB tidak dikenal.");
      const line = (value) => JSON.stringify(canonicalJson(JSON.parse(value)), null, 2) + "\n";
      return rulesReport(
        dir,
        "database.rules.json",
        JSON.stringify(live, null, 2) + "\n",
        local["database.rules.json"],
        line,
      );
    },
    indexes: async () => indexReport(firestore, required),
    hosting: async () => {
      const channel = await hosting(`/projects/${project}/sites/${project}/channels/live`);
      const versionId = hostingVersionId(channel.release?.version?.name);
      if (!versionId) throw new SafeError("Version ID channel Hosting live tidak ditemukan.");
      return {
        status: versionId === expectedVersion ? "MATCH" : "DIFFERENT",
        versionId,
        expectedVersion,
        previousKnownVersion: previousVersion,
      };
    },
    previousHostingVersion: async () => {
      const version = await hosting(`/sites/${project}/versions/${previousVersion}`);
      const versionId = hostingVersionId(version.name);
      if (versionId !== previousVersion) throw new SafeError("Version ID rollback tidak cocok.");
      return { status: version.status === "FINALIZED" ? "FINALIZED" : "NOT_FINALIZED", versionId };
    },
  };
  for (const [name, check] of Object.entries(checks)) {
    try {
      report[name] = await check();
    } catch (error) {
      report[name] = {
        status: "ERROR",
        message: error instanceof SafeError ? error.message : "Inspeksi gagal.",
      };
    }
  }
  console.log(JSON.stringify(report, null, 2));
  if (Object.values(report).some((part) => part?.status === "ERROR")) process.exitCode = 1;
  else if (
    report.firestoreRules.status !== "MATCH" ||
    report.rtdbRules.status !== "MATCH" ||
    report.hosting.status !== "MATCH" ||
    report.previousHostingVersion.status !== "FINALIZED" ||
    report.indexes.leaderboard.some((entry) => entry.status !== "READY")
  ) {
    process.exitCode = 2;
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(
      error instanceof SafeError
        ? error.message
        : "Verifikasi gagal. Periksa repo dan instalasi lokal.",
    );
    process.exitCode = 1;
  });
}

module.exports = { hostingVersionId, walkAssetFiles, indexReport, rulesReport };
