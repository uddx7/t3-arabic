import assert from "node:assert/strict";
import * as Child from "node:child_process";
import * as FS from "node:fs";
import * as OS from "node:os";
import * as Path from "node:path";
import { test } from "node:test";

const root = Path.resolve(import.meta.dirname, "..");
const NIGHTLY = "0.1.19-nightly.20261231.7098";

function makeHome() {
  const home = FS.mkdtempSync(Path.join(OS.tmpdir(), "t3-arabic-home-"));
  const bin = Path.join(home, ".t3", "bin");
  FS.mkdirSync(bin, { recursive: true });
  FS.writeFileSync(Path.join(bin, "t3"), `#!/bin/sh\necho t3 v${NIGHTLY}\n`, { mode: 0o755 });
  const userdata = Path.join(home, ".t3", "userdata");
  FS.mkdirSync(userdata, { recursive: true });
  const settings = Path.join(userdata, "desktop-settings.json");
  FS.writeFileSync(settings, `${JSON.stringify({ customFrontend: null }, null, 2)}\n`);
  return { home, settings };
}

function makeArchive() {
  const dir = FS.mkdtempSync(Path.join(OS.tmpdir(), "t3-arabic-archive-"));
  const build = Path.join(dir, "build");
  FS.mkdirSync(build, { recursive: true });
  FS.writeFileSync(Path.join(build, "index.html"), "<!doctype html><title>t3-arabic</title>\n");
  FS.writeFileSync(
    Path.join(build, ".t3-arabic-build.json"),
    `${JSON.stringify({ t3: NIGHTLY, overlay: "test", builtAt: "2027-01-01T00:00:00Z" }, null, 2)}\n`,
  );
  const archive = Path.join(dir, "t3-arabic.tar.gz");
  const packed = Child.spawnSync("tar", ["-czf", archive, "-C", dir, "build"], { encoding: "utf8" });
  assert.equal(packed.status, 0, packed.stderr);
  return archive;
}

function runInstall(home, archive, args = []) {
  return Child.spawnSync("sh", [Path.join(root, "install.sh"), ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      HOME: home,
      T3_ARABIC_ARCHIVE: archive,
      PATH: `${Path.join(home, ".t3", "bin")}:${process.env.PATH}`,
    },
  });
}

test("installer publishes the frontend and does not edit desktop-settings.json", { skip: process.platform === "win32" }, () => {
  const { home, settings } = makeHome();
  const before = FS.readFileSync(settings, "utf8");
  const result = runInstall(home, makeArchive());
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(FS.existsSync(Path.join(home, ".t3", "frontends", "t3-arabic", "index.html")), true);
  assert.equal(FS.readFileSync(settings, "utf8"), before);
  assert.match(result.stdout, /frontends\/t3-arabic/);
  assert.equal(/switch(ed|ing)? the frontend/i.test(result.stdout), false);
});

test("uninstall refuses while T3 is still showing the Arabic frontend", { skip: process.platform === "win32" }, () => {
  const { home, settings } = makeHome();
  const archive = makeArchive();
  const installed = runInstall(home, archive);
  assert.equal(installed.status, 0, installed.stderr + installed.stdout);
  const frontend = Path.join(home, ".t3", "frontends", "t3-arabic");
  FS.writeFileSync(
    settings,
    `${JSON.stringify({ customFrontend: { directory: frontend } }, null, 2)}\n`,
  );
  const result = runInstall(home, archive, ["uninstall"]);
  assert.notEqual(result.status, 0);
  assert.equal(FS.existsSync(Path.join(frontend, "index.html")), true);
});

test("Windows installer paths are covered on Windows only", { skip: process.platform !== "win32" }, () => {
  assert.equal(FS.existsSync(Path.join(root, "install.ps1")), true);
});
