# 0001 — Preserve fork boundaries and update from selected releases

- Date: 2026-11-05
- Status: accepted for the BIRD-34 documentation migration; Daniel reviews and merges.

## Context and decision

Birdplane is an independent AGPL community fork with upstream history and compatible
package, module, database and API names. Keep permanent fork seams in `apps/mcp`,
`apps/api/plane/recurrence`, and `deployments/birdplane` where practical. Keep
Kitchen additions in separate new files rather than rewriting upstream guidance.
Retain inherited documents unchanged against the selected upstream tag; the
contract applies to fork-owned parts.
The shipped [MCP guidance](../../apps/mcp/sikku/skills/plane-project-management/SKILL.md)
is a product asset, not a local memory to relocate; its
[packaging tests](../../apps/mcp/tests/test_guidance.py) depend on that contract.

Merge selected release tags into review branches; review migrations and each
retain/replace/adapt entry in the [update checklist](../../deployments/birdplane/upstream-update-checklist.md).
A merged upstream PR is insufficient: the selected tag must contain equivalent
behavior and pass the regression checks before retiring a patch. Keep source
baseline and live rollout evidence distinct. Historical decision context: v1.4.3 resolves to
`37a15d99231042b3ff5a4401fed479fdbec9effe` and is an ancestor of the fork; the
[overview](../../BIRDPLANE.md#upstream-alignment), root
[package version](../../package.json), and production
[Compose definition](../../deployments/birdplane/compose.yml) agree on v1.4.3.

## Scoped lean-AGENTS exception (superseded 2026-12-10)

The original BIRD-34 decision kept inherited Commands, Code Style and Backend tests
in the root AGENTS body to reduce upstream merge conflicts. Daniel's subsequent
"Upstream-Teil abgrenzen" decision replaces that exception: the inherited body is
preserved in [upstream guidance](../upstream/plane-agent-guide.md), with routing
from the lean root [AGENTS](../../AGENTS.md). Contract checks apply to Birdplane-owned
parts. The [trust log](../trust-log.md) records the exact decision.

[CONTRIBUTING](../../CONTRIBUTING.md) likewise puts fork instructions in a small
delimited section and retains the inherited body; its scattered fork edits move to
that section. Markdown range-ignore comments preserve inherited formatting while
allowing the fork section to be formatted. This avoids a recurring upstream
formatting diff. [README](../../README.md) is the exception: BIRD-24 deliberately
replaced the upstream body with Birdplane's own entry point, so it stays
fork-owned and only gains routing links. Resolve upstream README changes by
keeping the fork version.

## Consequences and sources

Upstream instructions may describe upstream offerings, clone URLs and `preview`
workflows. The fork section and [GitHub targeting guide](../agents/fork-github.md)
route contributors to Birdplane's actual release branch and checks. Do not treat
inherited workflows as the fork gate. The separate inherited file retains this context without expanding root routing.

Sources: v1.4.3 versions of `AGENTS.md`, `README.md`, and `CONTRIBUTING.md`;
[fork overview](../../BIRDPLANE.md), [update checklist](../../deployments/birdplane/upstream-update-checklist.md),
and [deployment branch contract](../../deployments/birdplane/git-compose.md).
