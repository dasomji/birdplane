import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

for (const code of [0, 7]) {
  test(`logged check preserves exit ${code} and captures both streams`, (t) => {
    const root = mkdtempSync(join(tmpdir(), "birdplane-logged-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "scripts/kitchen"), { recursive: true });
    copyFileSync(new URL("./logged-check.mjs", import.meta.url), join(root, "scripts/kitchen/logged-check.mjs"));
    writeFileSync(
      join(root, "scripts/kitchen/check-fast.mjs"),
      `console.log("stdout detail"); console.error("stderr detail"); process.exit(${code});`
    );
    const result = spawnSync(process.execPath, ["scripts/kitchen/logged-check.mjs", "check:fast"], {
      cwd: root,
      encoding: "utf8",
    });
    assert.equal(result.status, code);
    assert.equal(result.stdout.trim().split("\n").length, 1);
    assert.match(result.stdout, new RegExp(`check:fast ${code === 0 ? "PASS" : "FAIL"}`));
    assert.equal(result.stderr, "");
    const directory = join(root, ".kitchen/evidence");
    const log = readFileSync(join(directory, readdirSync(directory)[0]), "utf8");
    assert.match(log, /stdout detail/);
    assert.match(log, /stderr detail/);
  });
}
