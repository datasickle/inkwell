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
  if ((result.status ?? 1) !== 0) process.exit(result.status ?? 1);
  const copy = spawnSync(process.execPath, [path.resolve("scripts/copy-app.mjs")], {
    stdio: "inherit",
    env,
  });
  process.exit(copy.status ?? 1);
}

if (!tooOld) {
  runBuild();
}

const platformMap = { linux: "linux", win32: "win", darwin: "darwin" };
const archMap = { x64: "x64", arm64: "arm64" };
const platform = platformMap[process.platform];
const arch = archMap[process.arch];
if (!platform || !arch) {
  throw new Error(`Unsupported build platform: ${process.platform}/${process.arch}`);
}

// npm 的 node-<platform>-<arch> 包自带二进制（默认在 Linux 构建机上作为可选依赖安装），
// 优先用它，避免构建环境访问 nodejs.org 失败。
const bundledPackage = `node-${platform}-${arch}`;
const bundledNode =
  process.platform === "win32"
    ? path.resolve("node_modules", bundledPackage, "node.exe")
    : path.resolve("node_modules", bundledPackage, "bin", "node");
if (existsSync(bundledNode)) {
  console.log(`[build] Node ${process.versions.node} is older than ${REQUIRED.join(".")}; using bundled ${bundledPackage}`);
  runBuild(bundledNode, path.dirname(bundledNode));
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
const archivePattern =
  process.platform === "win32"
    ? new RegExp(`^([0-9a-f]{64})\\s+(node-v24\\.[^\\s]+-${platform}-${arch}\\.zip)$`, "m")
    : process.platform === "darwin"
      ? new RegExp(`^([0-9a-f]{64})\\s+(node-v24\\.[^\\s]+-${platform}-${arch}\\.tar\\.gz)$`, "m")
      : new RegExp(`^([0-9a-f]{64})\\s+(node-v24\\.[^\\s]+-${platform}-${arch}\\.tar\\.xz)$`, "m");
const match = sums.match(archivePattern);
if (!match) {
  throw new Error(`Could not find a Node 24 ${platform}-${arch} archive in SHASUMS256.txt`);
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
const extractArgs =
  process.platform === "win32"
    ? ["-xf", archivePath, "-C", path.join(tempRoot, "out")]
    : process.platform === "darwin"
      ? ["-xzf", archivePath, "-C", path.join(tempRoot, "out")]
      : ["-xJf", archivePath, "-C", path.join(tempRoot, "out")];
const extract = spawnSync("tar", extractArgs, {
  stdio: "inherit",
});
if (extract.status !== 0) {
  throw new Error(`Failed to extract ${archive}`);
}
const nodeDir = archive.replace(/\.(tar\.xz|tar\.gz|zip)$/, "");
const nodeBin =
  process.platform === "win32"
    ? path.join(tempRoot, "out", nodeDir, "node.exe")
    : path.join(tempRoot, "out", nodeDir, "bin", "node");
if (!existsSync(nodeBin)) {
  throw new Error(`Downloaded Node binary not found at ${nodeBin}`);
}
console.log(`[build] Using Node ${nodeBin}`);
runBuild(nodeBin, path.dirname(nodeBin));
