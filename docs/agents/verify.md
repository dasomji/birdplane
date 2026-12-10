# Verification toolbox

Install with `pnpm install --frozen-lockfile`; read runtime requirements from
`.mise.toml#node`, `package.json#packageManager` and
`.github/workflows/birdplane-checks.yml#check-full`. Use a development Docker
context. Read the [isolated development guide](development.md) before booting a
stack. Disk checks and command termination live in
`scripts/kitchen/lib/process.mjs#assertDisk` and `scripts/kitchen/lib/process.mjs#execute`.

## Commands and coverage

Each package check prints one result line with its full log path under ignored
`.kitchen/evidence/` (`scripts/kitchen/logged-check.mjs#commands`). CI uploads
phase logs and wrapper logs, including failures
(`.github/workflows/birdplane-checks.yml#check-full`). Direct diagnostic commands
below are verbose; redirect them to ignored logs when recording evidence.
Timings are planning estimates, not evidence for the current head; measure the
actual command and record its SHA/result/duration/log in the PR.

| Command                                                                             | Coverage                                                                                              | Rough runtime                                               | Output                                                | Recommended use                                            |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| `pnpm check:fast`                                                                   | Staged format/lint, dependent typechecks/builds and related tests; all owned documentation references | About 10–60s for docs/gates; package builds may take longer | One line; detailed snapshot log                       | Every commit, enforced by the hook                         |
| `pnpm check:full`                                                                   | All existing aggregate phases, plus documentation references                                          | About 14–25m; cold builds may take longer                   | One line; complete wrapper and per-phase logs/results | Before handoff and in Ubuntu CI                            |
| `pnpm check:gate`                                                                   | Gate selection, staging, runner failure handling, upstream exemptions and logging                     | Usually under 10s                                           | One line; Node output in log                          | Gate, hook, CI or verification changes                     |
| `pnpm verify:app`                                                                   | Seeded browser/API/database/MCP stdio journeys, failure case and owned cleanup                        | Several minutes; cold images/browser install longer         | One line; sanitized diagnostic logs/results           | Runtime changes affecting these journeys; final acceptance |
| `pnpm check:full --phase api-ruff --phase root-docs-format --phase root-docs-links` | Focused independent diagnostics; incomplete aggregate deliberately exits nonzero                      | Seconds to a few minutes                                    | One FAIL line; selected results in log                | Diagnose one full-gate failure, never claim full coverage  |

## Fast gate and hook

The hook preserves lint-staged and chains an existing repository pre-commit hook
(`.husky/pre-commit#legacy_hook`). Partial staging remains managed by lint-staged
(`package.json#lint-staged`). The fast gate exports the index to an isolated
source snapshot; changes in the working tree cannot repair a staged error
(`scripts/kitchen/lib/staged.mjs#stagedSnapshot`,
`scripts/kitchen/fast.test.mjs#references read the staged index even when the working tree repairs them`).
An offline frozen install needs a populated local pnpm store.

Selection and dependent filters are enforced by
`scripts/kitchen/lib/selection.mjs#selectChecks` and
`scripts/kitchen/check-fast.mjs#selection`. Unknown paths fail outside upstream
merges; a merge lists unmapped upstream paths without promising blanket full-gate
coverage. Unknown fork deployment paths still fail. API Python lint is deferred
to the full exemption-aware checker; it does not gain a formatting requirement.
MCP Ruff executes inside its own locked project. Infrastructure validation uses
synthetic variables, not production env files
(`scripts/kitchen/lib/infrastructure.mjs#checkCompose`). Workflow parsing uses
the locked parser; actionlint also runs if already installed
(`scripts/kitchen/lib/infrastructure.mjs#checkWorkflows`).

The unchanged kitchen checker is `scripts/check_refs.py#main`. The fast gate
points its read-only Git discovery at the index snapshot, retaining parent history;
Git overrides are scoped to that subprocess (`scripts/kitchen/check-fast.mjs#snapshot`).
It checks files, headings, symbols and package scripts, not the truth of claims.
The explicit Birdplane-owned document list is in
`scripts/kitchen/lib/reference-docs.mjs#referenceDocs`, per Daniel's decision 3
([ADR 0001](../adr/0001-preserve-fork-boundaries-and-selected-releases.md)).
Inherited Plane files are preserved outside this owned scope; mixed upstream
CONTRIBUTING content remains unchanged apart from its fork routing block.

## Full gate and CI

Read the exhaustive phase list and execution order from
`scripts/kitchen/check-full.mjs#phases`. Existing workspace checks/builds/tests,
branding/filter tests, API lint/image/services/pytest/migrations/boot, MCP
unit/lint/wheel/container guidance, backup/deployment checks, infrastructure,
Markdown and cleanup remain mandatory. The added reference phase runs alongside
them. Focused diagnostics leave omitted phases blocked
(`scripts/kitchen/lib/selection.mjs#selectFullPhases`,
`scripts/kitchen/lib/process.mjs#Gate`). No missing or skipped lane counts as green.

The API test stack owns its resources, uses tracked-source build contexts and
includes both pytest discovery patterns and real migrations
(`scripts/kitchen/check-full.mjs#compose`, `scripts/kitchen/lib/context.mjs#trackedContext`).
The boot smoke also requires refusal when the database is unreachable
(`scripts/kitchen/lib/api-smoke.py#refused`). Keep production Compose separate.
Resource cleanup contributes to the result; independent phases continue after a
failure (`scripts/kitchen/check-full.mjs#phase`, `scripts/kitchen/lib/process.mjs#Gate`).

Ubuntu CI runs the same full command on PRs to and pushes on the fork default
branch (`.github/workflows/birdplane-checks.yml#check-full`). Preserve the focused
API/MCP/deployment lanes as additional checks. GitHub branch protection is not the
merge gate: the merging agent verifies every applicable check/review on the exact
head under kitchen's merge skill. The [trust log](../trust-log.md) records Daniel's
removal of the old protection.

## Per-component justified exceptions

The existing register `scripts/kitchen/upstream-exemptions.json#upstreamRef`
is deliberately unchanged by this migration. Exact upstream Ruff diagnostics and
registered document formatting are authenticated by source blobs, with tag checks
when available (`scripts/kitchen/lib/upstream-exemptions.mjs#verifyRuffExemptions`,
`scripts/kitchen/lib/upstream-exemptions.mjs#docsFormatPaths`). Additional, stale,
duplicate or changed violations fail. API checks do not apply fixes.
Only the [upstream-update procedure](../../deployments/birdplane/upstream-update-checklist.md#upstream-verification-exemptions)
may re-pin a byte-identical upstream file; a fork-modified file must satisfy the
normal check. No repository-wide waiver is introduced.

## Coverage limits and evidence

The generic journey does not cover admin/space, live collaboration,
uploads/object storage, email delivery, scheduled recurrence/beat, MCP HTTP/OAuth
or responsive layout audits. These are declared absences from that journey,
not removed checks. Use affected focused tests/audit producers when those areas
change; they are unnecessary for a contract/docs and check-output migration.
Database, migrations and boot are covered, so cannot be declared absent
(`scripts/kitchen/check-full.mjs#phases`, `scripts/kitchen/verify-app.mjs#main`).

The full runner writes resource measurements and per-phase statuses alongside
logs (`scripts/kitchen/lib/process.mjs#Gate`). Process-tree RSS excludes Docker
memory and host memory includes other workloads: both are measurement limits.
Evidence is ignored (`.gitignore`); no separate receipts file exists. PR evidence
lists actual commands, tested SHA, one-line outcomes and durable log links. Review
logs/captures before `evidence put`; retain text results beside expiring links.
Production recovery and deployment validation are in [deployment recovery](deployment.md).
