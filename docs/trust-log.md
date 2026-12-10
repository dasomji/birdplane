# Trust log

## 2026-12-08 · Self-merge of a small fix

- Case: birdplane#24, "fix(mcp): send a birdplane-mcp User-Agent to Plane"; 2 files, cause evidenced, test red→green, no unexpected problems.
- Proposal: agent self-merge after verified correction and green CI.
- Decision: Daniel, „der change ist klein und es sind keine unvorhergesehenen probleme aufgetreten, insofern darfst du selber mergen“; T3 thread of that work, precedent supplied from KITCHEN-77.
- Scope: PR #24 only; the agent merged it after green CI, on 2026-12-08T15:33:59Z.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/24

## 2026-12-10 · Kitchen contract v5 migration

- Case: bring the repo to kitchen contract v5 (agent docs, verification toolbox, trust log); merging triggers a deployment of Plane and its MCP service.
- Proposal: the agent's migration gap list and the verification toolbox listed in the PR.
- Decision: Daniel, "Alle aktiven jetzt" (migrate all active repos now), "Pauschal, Abweichungen im PR" (accept each proposed toolbox, objections in the PR) and "Du, nach CI + Review" (the orchestrating agent merges after green CI and a clean cross-family review); T3 thread of 2026-12-10.
- Scope: this migration PR; merged by the orchestrating agent after green CI on the head, a clean cross-family review with nothing weakened, and the deploy check afterwards.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/25

## 2026-12-10 · Upstream merge commits

- Case: squash-only repository settings conflicted with preserving upstream merge ancestry.
- Proposal: agent; permit merge/rebase methods and record the upstream synchronization branch glob.
- Decision: Daniel, "wir haben doch eigentlich gesagt, dass wir keine einschränkungen auf github machen. also ja, einschalten und dann schauen warum es zu diesem widerspruch kam"; T3 thread of the KITCHEN-77 redesign, 2026-12-10.
- Scope: this migration PR; the parent thread enabled merge commits/rebase, and this PR records `merge-commit-branches: sync/upstream-*`.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/25

## 2026-12-10 · Remove legacy branch protection

- Case: protection was left over from the old squash-only setup dropped on 2026-11-14; kitchen #42 removed that skill.
- Proposal: agent; remove the remaining protection and retain exact-head CI/review verification in the merge workflow.
- Decision: Daniel, "Branch-Schutz entfernen"; T3 thread of the KITCHEN-77 redesign, 2026-12-10.
- Scope: this migration PR; protection was removed by the parent thread on 2026-12-10. This entry grants no additional merge permission.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/25

## 2026-12-10 · Separate inherited upstream guidance

- Case: root inherited Plane instructions conflicted with lean routing and contract checks for fork-owned guidance.
- Proposal: agent; separate inherited content while preserving upstream files unchanged.
- Decision: Daniel, "Upstream-Teil abgrenzen"; T3 thread of the KITCHEN-77 redesign, 2026-12-10.
- Scope: this migration PR; move the inherited root body to a marked upstream file, reference it from AGENTS, and apply contract rules to Birdplane-owned parts. Run the unchanged reference checker with an explicit list of Birdplane-owned documents, excluding inherited upstream files, as clarified in decision 3.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/25

## 2026-12-10 · Defer Phase provisioning

- Case: the migration could not see a Birdplane Phase app; imports and syncs require separately granted temporary access.
- Proposal: agent; link a visible app only, defer secret import/comparison and production settings.
- Decision: Daniel, "es gibt keine kitchen-app auf phase … ich lege apps an, den rest kannst du eh über die cli machen. coolify_api_token gibt es in der phase app coolify-agent. Hier öffne ich den access aber nur zeitweise"; T3 migration thread of 2026-12-10, standing migration clarification.
- Scope: this migration PR; only Daniel creates Phase apps; no value import/comparison or production settings change here. S1/S2 remain failing for the daily audit's later upgrade.
- Rule: none.
- Link: https://github.com/dasomji/birdplane/pull/25
