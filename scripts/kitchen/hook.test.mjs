import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isolatedEnvironment } from "./lib/environment.mjs";

for (const legacyExit of [0, 19]) {
  test(`pre-commit chains legacy hook and preserves its exit ${legacyExit}`, (t) => {
    const root = mkdtempSync(join(tmpdir(), "birdplane-hook-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const env = isolatedEnvironment();
    execFileSync("git", ["init", "-q"], { cwd: root, env });
    mkdirSync(join(root, ".husky"));
    mkdirSync(join(root, "bin"));
    copyFileSync(new URL("../../.husky/pre-commit", import.meta.url), join(root, ".husky/pre-commit"));
    writeFileSync(
      join(root, ".git/hooks/pre-commit"),
      `#!/bin/sh\nprintf 'legacy\\n' >> "$HOOK_PROOF"\nexit ${legacyExit}\n`,
      { mode: 0o755 }
    );
    writeFileSync(join(root, "bin/pnpm"), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$HOOK_PROOF"\n', {
      mode: 0o755,
    });
    const proof = join(root, "proof.log");
    const result = spawnSync("sh", [".husky/pre-commit"], {
      cwd: root,
      env: { ...env, PATH: `${join(root, "bin")}:${env.PATH}`, HOOK_PROOF: proof },
      encoding: "utf8",
    });
    assert.equal(result.status, legacyExit, result.stdout + result.stderr);
    assert.deepEqual(
      readFileSync(proof, "utf8").trim().split("\n"),
      legacyExit === 0 ? ["legacy", "lint-staged", "check:fast"] : ["legacy"]
    );
  });
}
