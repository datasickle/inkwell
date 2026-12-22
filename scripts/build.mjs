import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createWriteStream, existsSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const REQUIRED = [22, 23, 4];
const current = process.versions.node.split(".").map(Number);
const tooOld =
  current[0] < REQUIRED[0] ||
  (current[0] === REQUIRED[0] &&
    (current[1] < REQUIRED[1] ||
      (current[1] === REQUIRED[1] && current[2] < REQUIRED[2])));

function runBuild(node = process.execPath, extraPath = "") {
  const astroCli = path.resolve("node_modules/astro/bin/astro.mjs");
  const env = { ...process.env };
  if (extraPath) env.PATH = extraPath + path.delimiter + (env.PATH || "");
  const result = spawnSync(node, [astroCli, "build"], {
    stdio: "inherit",
    env,
  });
  process.exit(result.status ?? 1);
}

if (!tooOld) {
  runBuild();
}

console.log(
  `[build] Node ${process.versions.node} is older than ${REQUIRED.join(".")}; downloading a temporary Node 24 runtime...`,
);

const base = "https://nodejs.org/dist/latest-v24.x/";
const sumsResponse = await fetch(base + "SHASUMS256.txt");
if (!sumsResponse.ok) {
  throw new Error(`Failed to fetch Node checksums: ${sumsResponse.status}`);
}
const sums = await sumsResponse.text();
const match = sums.match(/^([0-9a-f]{64})\s+(node-v24\.[^\s]+-linux-x64\.tar\.xz)$/m);
if (!match) {
  throw new Error("Could not find a Node 24 linux-x64 archive in SHASUMS256.txt");
}
const [, expectedHash, archive] = match;
const tempRoot = mkdtempSync(path.join(tmpdir(), "xlike-node24-"));
const archivePath = path.join(tempRoot, archive);
const response = await fetch(base + archive);
if (!response.ok) {
  throw new Error(`Failed to download ${archive}: ${response.status}`);
}
await pipeline(Readable.fromWeb(response.body), createWriteStream(archivePath));
const actualHash = createHash("sha256")
  .update(await (await import("node:fs/promises")).readFile(archivePath))
  .digest("hex");
if (actualHash !== expectedHash) {
  throw new Error(`Node archive checksum mismatch: ${actualHash}`);
}
mkdirSync(path.join(tempRoot, "out"));
const extract = spawnSync("tar", ["-xJf", archivePath, "-C", path.join(tempRoot, "out")], {
  stdio: "inherit",
});
if (extract.status !== 0) {
  throw new Error(`Failed to extract ${archive}`);
}
const nodeDir = archive.replace(/\.tar\.xz$/, "");
const nodeBin = path.join(tempRoot, "out", nodeDir, "bin", "node");
if (!existsSync(nodeBin)) {
  throw new Error(`Downloaded Node binary not found at ${nodeBin}`);
}
console.log(`[build] Using Node ${nodeBin}`);
runBuild(nodeBin, path.dirname(nodeBin));
