import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isolatedEnvironment } from "./lib/environment.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "kitchen-fast-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = isolatedEnvironment();
  const git = (...args) => execFileSync("git", args, { cwd: root, env, encoding: "utf8", stdio: "pipe" });
  git("init", "-q", "-b", "fixture-main");
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.invalid");
  mkdirSync(join(root, "scripts"));
  for (const directory of [
    "docs/agents",
    "docs/adr",
    "deployments/birdplane",
    "apps/mcp/sikku/skills/plane-project-management",
    "apps/api/plane/utils/filters",
  ])
    mkdirSync(join(root, directory), { recursive: true });
  for (const name of [
    "AGENTS.md",
    "GLOSSARY.md",
    "README.md",
    "BIRDPLANE.md",
    "docs/trust-log.md",
    "docs/agents/fixture.md",
    "docs/adr/fixture.md",
    "deployments/birdplane/fixture.md",
    "apps/mcp/README.md",
    "apps/mcp/sikku/skills/plane-project-management/SKILL.md",
    "apps/api/plane/utils/filters/README.md",
  ])
    writeFileSync(join(root, name), "# Fixture\n");
  copyFileSync(new URL("../check_refs.py", import.meta.url), join(root, "scripts/check_refs.py"));
  writeFileSync(join(root, "package.json"), "{}\n");
  git("add", ".");
  git("-c", "core.hooksPath=/dev/null", "commit", "-qm", "baseline");
  const bin = join(root, "bin");
  mkdirSync(bin);
  // Stub only external tools: this fixture exercises selection and CLI reporting.
  writeFileSync(join(bin, "pnpm"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  writeFileSync(join(bin, "uvx"), "#!/bin/sh\necho unexpected-uvx >&2\nexit 1\n", { mode: 0o755 });
  writeFileSync(join(bin, "uv"), '#!/bin/sh\necho "$(pwd)|$*" >> "$UV_LOG"\nexit 0\n', { mode: 0o755 });
  const run = () =>
    spawnSync(process.execPath, [new URL("./check-fast.mjs", import.meta.url).pathname], {
      cwd: root,
      env: { ...env, PATH: `${bin}:${env.PATH}`, UV_LOG: join(root, "uv.log") },
      encoding: "utf8",
    });
  return { root, git, run };
}

test("staged API Python defers Ruff to the exact L2 exemption-aware check", (t) => {
  const { root, git, run } = fixture(t);
  mkdirSync(join(root, "apps/api"), { recursive: true });
  writeFileSync(join(root, "apps/api/upstream.py"), "value=  1\n");
  git("add", "apps/api/upstream.py");
  const result = run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /API Ruff check-only.*mandatory full/);
  assert.doesNotMatch(result.stdout + result.stderr, /unexpected-uvx|ruff.*format/);
});

test("staged MCP Python runs the locked Ruff inside apps/mcp, as CI does", (t) => {
  const { root, git, run } = fixture(t);
  mkdirSync(join(root, "apps/mcp/sikku"), { recursive: true });
  writeFileSync(join(root, "apps/mcp/sikku/tool.py"), "value = 1\n");
  git("add", "apps/mcp/sikku/tool.py");
  const result = run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /unexpected-uvx/);
  const calls = readFileSync(join(root, "uv.log"), "utf8").trim().split("\n");
  const [cwd] = calls[0].split("|");
  assert.ok(
    cwd.startsWith(join(root, ".kitchen/tmp/staged-")) && cwd.endsWith("/apps/mcp"),
    `Ruff runs in the staged snapshot's apps/mcp, not the working tree: ${cwd}`
  );
  // One sync, before Ruff; pytest reuses it.
  assert.deepEqual(
    calls.map((line) => line.split("|")[1]),
    [
      "sync --frozen --python 3.12",
      "run --no-sync ruff check sikku/tool.py",
      "run --no-sync ruff format --check sikku/tool.py",
      "run --no-sync pytest -q",
    ]
  );
});

test("a real merge lists unmapped paths without promising full-gate coverage", (t) => {
  const { root, git, run } = fixture(t);
  git("checkout", "-qb", "upstream-update");
  writeFileSync(join(root, "upstream.config"), "upstream update\n");
  git("add", "upstream.config");
  git("-c", "core.hooksPath=/dev/null", "commit", "-qm", "upstream update");
  git("checkout", "-q", "fixture-main");
  git("-c", "core.hooksPath=/dev/null", "merge", "--no-ff", "--no-commit", "upstream-update");
  const result = run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Unmapped paths in a merge commit have no fast check: upstream.config/);
  assert.match(result.stdout, /only by whichever check:full phases include them and by review/);
  assert.doesNotMatch(result.stdout, /deferred to mandatory full check:full/);
});

test("references read the staged index even when the working tree repairs them", (t) => {
  const { root, git, run } = fixture(t);
  writeFileSync(join(root, "AGENTS.md"), "[broken](missing.md)\n");
  git("add", "AGENTS.md");
  writeFileSync(join(root, "AGENTS.md"), "[valid](package.json)\n");
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /missing file missing.md/);
  assert.equal(git("diff", "--cached", "--", "AGENTS.md").includes("missing.md"), true);
});

test("new owned docs are checked outside the existing guide folders", (t) => {
  const { root, git, run } = fixture(t);
  writeFileSync(join(root, "docs/new-guide.md"), "[broken](missing-guide-target.md)\n");
  git("add", "docs/new-guide.md");
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /missing file missing-guide-target.md/);
});

test("decision 3 preserves inherited docs outside the owned reference scope", (t) => {
  const { root, git, run } = fixture(t);
  mkdirSync(join(root, "docs/upstream"));
  writeFileSync(join(root, "docs/linting.md"), "`pnpm inherited-only-script`\n");
  writeFileSync(join(root, "docs/upstream/guide.md"), "[upstream](not-in-fork.md)\n");
  git("add", "docs");
  const result = run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
