import * as Child from "node:child_process";
import * as FS from "node:fs";
import * as OS from "node:os";
import * as Path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = Path.resolve(Path.dirname(fileURLToPath(import.meta.url)), "..");

function readMaybe(filePath) {
  return FS.existsSync(filePath) ? FS.readFileSync(filePath) : null;
}

function sameBytes(left, right) {
  if (left == null && right == null) return true;
  if (left == null || right == null) return false;
  return Buffer.compare(left, right) === 0;
}

function mergeOverlay(official, base, overlay) {
  const tmp = FS.mkdtempSync(Path.join(OS.tmpdir(), "t3-arabic-merge-"));
  const officialPath = Path.join(tmp, "official");
  const basePath = Path.join(tmp, "base");
  const overlayPath = Path.join(tmp, "overlay");
  try {
    FS.writeFileSync(officialPath, official);
    FS.writeFileSync(basePath, base);
    FS.writeFileSync(overlayPath, overlay);
    const result = Child.spawnSync("git", ["merge-file", "-p", officialPath, basePath, overlayPath], {
      encoding: "buffer",
    });
    if (result.status !== 0) return null;
    return result.stdout;
  } finally {
    FS.rmSync(tmp, { recursive: true, force: true });
  }
}

export function missingArabicKeys(en, ar) {
  return Object.keys(en).filter((key) => !(key in ar));
}

export function untranslatedArabicKeys(en, ar, verbatimKeys) {
  const allowed = new Set(verbatimKeys);
  return Object.keys(en).filter((key) => key in ar && ar[key] === en[key] && !allowed.has(key));
}

export async function applyOverlay({ t3Root, overlayRoot, upstreamDir, overlayDir }) {
  const root = t3Root ?? upstreamDir;
  const overlay = overlayRoot ?? overlayDir;
  const manifest = JSON.parse(FS.readFileSync(Path.join(overlay, "manifest.json"), "utf8"));
  const conflicts = [];
  const writes = [];
  for (const file of manifest.files) {
    const officialPath = Path.join(root, file);
    const overlayPath = Path.join(overlay, "files", file);
    const basePath = Path.join(overlay, "base", file);
    const officialBytes = readMaybe(officialPath);
    const overlayBytes = FS.readFileSync(overlayPath);
    const baseBytes = readMaybe(basePath);
    if (officialBytes == null && baseBytes != null) {
      throw new Error(`missing: ${file}`);
    }
    if (sameBytes(officialBytes, overlayBytes)) continue;
    if (sameBytes(officialBytes, baseBytes)) {
      writes.push([officialPath, overlayBytes]);
      continue;
    }
    if (officialBytes != null && baseBytes != null) {
      const merged = mergeOverlay(officialBytes, baseBytes, overlayBytes);
      if (merged != null) {
        writes.push([officialPath, merged]);
        continue;
      }
    }
    conflicts.push(file);
  }
  if (conflicts.length > 0) {
    throw new Error(`conflict: ${conflicts.join("\nconflict: ")}`);
  }
  for (const [officialPath, contents] of writes) {
    FS.mkdirSync(Path.dirname(officialPath), { recursive: true });
    FS.writeFileSync(officialPath, contents);
  }
}

function run(command, args, options = {}) {
  const result = Child.spawnSync(command, args, {
    stdio: "inherit",
    ...options,
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with ${result.status}`);
  }
}

function nightlyTag(version) {
  return version.startsWith("v") ? version : `v${version}`;
}

function stripVersion(version) {
  return version.replace(/^v/, "");
}

export function resolveVersion() {
  const versionFlag = process.argv.indexOf("--version");
  if (versionFlag >= 0 && process.argv[versionFlag + 1]) {
    return stripVersion(process.argv[versionFlag + 1]);
  }
  if (process.env.T3_ARABIC_VERSION) return stripVersion(process.env.T3_ARABIC_VERSION);
  const t3Bin = Path.join(OS.homedir(), ".t3", "bin", "t3");
  const result = Child.spawnSync(t3Bin, ["--version"], { encoding: "utf8" });
  const match = `${result.stdout ?? ""}`.match(/^t3 v(.+)$/m);
  if (!match) throw new Error("could not read the installed T3 Nightly version");
  return match[1].trim();
}

export async function prepareCheckout(version) {
  const tag = nightlyTag(version);
  const cloneDir = Path.join(ROOT, ".upstream", "t3code");
  if (!FS.existsSync(Path.join(cloneDir, ".git"))) {
    FS.mkdirSync(Path.dirname(cloneDir), { recursive: true });
    run("git", ["clone", "--filter=blob:none", "--no-checkout", "https://github.com/pingdotgg/t3code.git", cloneDir]);
  }
  run("git", ["fetch", "--depth", "1", "origin", "tag", tag], { cwd: cloneDir });
  run("git", ["checkout", "--force", tag], { cwd: cloneDir });
  run("git", ["clean", "-fd"], { cwd: cloneDir });
  return cloneDir;
}

function readJson(filePath) {
  return JSON.parse(FS.readFileSync(filePath, "utf8"));
}

function assertCatalogs(t3Root) {
  const en = readJson(Path.join(t3Root, "apps/web/src/i18n/translations/en.json"));
  const ar = readJson(Path.join(t3Root, "apps/web/src/i18n/translations/ar.json"));
  const missing = missingArabicKeys(en, ar);
  if (missing.length > 0) {
    throw new Error(`missing Arabic keys:\n${missing.join("\n")}`);
  }
  const verbatimPath = Path.join(ROOT, "overlay", "verbatim-keys.json");
  const verbatim = FS.existsSync(verbatimPath) ? readJson(verbatimPath) : [];
  const untranslated = untranslatedArabicKeys(en, ar, verbatim);
  if (untranslated.length > 0) {
    throw new Error(`untranslated Arabic keys:\n${untranslated.join("\n")}`);
  }
}

function copyDir(from, to) {
  FS.rmSync(to, { recursive: true, force: true });
  FS.mkdirSync(Path.dirname(to), { recursive: true });
  FS.cpSync(from, to, { recursive: true });
}

export async function packageFrontend(version) {
  const t3Root = await prepareCheckout(version);
  await applyOverlay({ t3Root, overlayRoot: Path.join(ROOT, "overlay") });
  run("vp", ["i"], { cwd: t3Root });
  run("vp", ["run", "--filter", "@t3tools/web", "i18n:generate"], { cwd: t3Root });
  assertCatalogs(t3Root);
  run("vp", ["run", "i18n:check"], { cwd: t3Root });
  const env = { ...process.env };
  delete env.VITE_HTTP_URL;
  delete env.VITE_WS_URL;
  run("vp", ["build"], { cwd: Path.join(t3Root, "apps/web"), env });
  const dist = Path.join(ROOT, ".state", "dist");
  copyDir(Path.join(t3Root, "apps/web/dist"), dist);
  const manifest = readJson(Path.join(ROOT, "overlay", "manifest.json"));
  const marker = {
    t3: version,
    overlay: manifest.sourceCommit,
    builtAt: new Date().toISOString(),
  };
  FS.writeFileSync(Path.join(dist, ".t3-arabic-build.json"), `${JSON.stringify(marker, null, 2)}\n`);
  if (!FS.existsSync(Path.join(dist, "index.html"))) {
    throw new Error("web build did not produce index.html");
  }
  const packRoot = Path.join(ROOT, ".state", "pack");
  copyDir(dist, Path.join(packRoot, "build"));
  const archive = Path.join(ROOT, ".state", "t3-arabic.tar.gz");
  FS.rmSync(archive, { force: true });
  run("tar", ["-czf", archive, "-C", packRoot, "build"]);
  return { dist, archive, marker };
}

async function main() {
  const command = process.argv[2] === "package" ? "package" : "overlay";
  const version = resolveVersion();
  if (command === "package") {
    const result = await packageFrontend(version);
    process.stdout.write(`Packed ${result.archive}\n`);
    return;
  }
  const t3Root = await prepareCheckout(version);
  await applyOverlay({ t3Root, overlayRoot: Path.join(ROOT, "overlay") });
  process.stdout.write(`Applied Arabic overlay to ${t3Root}\n`);
}

const isDirect = process.argv[1] && Path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
}
