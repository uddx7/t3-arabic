import assert from "node:assert/strict";
import * as FS from "node:fs";
import * as OS from "node:os";
import * as Path from "node:path";
import { test } from "node:test";
import { applyOverlay } from "../bin/build.mjs";

const root = Path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(FS.readFileSync(Path.join(root, "overlay/manifest.json"), "utf8"));

test("overlay snapshot contains every manifest file and nothing else", () => {
  assert.equal(manifest.sourceCommit, "3d56dab5a198030d1b36ee8079ffaf719e3cb19c");
  assert.ok(manifest.files.includes("apps/web/src/i18n/translations/ar.json"));
  assert.equal(manifest.files.includes("apps/web/src/i18n/translations/en.json"), false);
  assert.equal(manifest.files.some((file) => file.startsWith("apps/mobile/")), false);
  assert.equal(manifest.files.some((file) => file.startsWith("apps/desktop/")), false);
  for (const file of manifest.files) {
    assert.equal(FS.existsSync(Path.join(root, "overlay/files", file)), true, file);
  }
});

test("overlay refuses to overwrite a file that diverged from the Arabic base", async () => {
  const dir = FS.mkdtempSync(Path.join(OS.tmpdir(), "t3-arabic-overlay-"));
  for (const file of manifest.files) {
    const source = Path.join(root, "overlay/base", file);
    if (!FS.existsSync(source)) continue;
    const target = Path.join(dir, file);
    FS.mkdirSync(Path.dirname(target), { recursive: true });
    FS.copyFileSync(source, target);
  }
  FS.writeFileSync(Path.join(dir, "apps/web/src/components/ui/sidebar.tsx"), "export const sidebar = 'diverged';\n");
  await assert.rejects(
    () => applyOverlay({ t3Root: dir, overlayRoot: Path.join(root, "overlay") }),
    /sidebar\.tsx/,
  );
});

