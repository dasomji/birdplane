# Trust log

## 2026-12-12 · Merge #26 (Django 5.2.15 → 5.2.20, one pin) under R1

- Case: security sweep PR #26 changes only the Django pin in
  `apps/api/requirements/base.txt` from 5.2.15 to 5.2.20 (patch releases in the
  same LTS line; GHSA-2f9m-qhxg-w5v5, GHSA-2q44-jvmf-fqjp, GHSA-6v66-qxmf-99r3,
  GHSA-863v-qwvv-xg3r, GHSA-c7wh-8726-4mmj, GHSA-cc89-hg86-h2hx,
  GHSA-fh3p-824r-m74q, GHSA-gmp6-3w93-2w6x, GHSA-hp5x-9rj6-742r,
  GHSA-q4vj-h54x-h77f). Django adds no migration and needs no configuration or
  environment change between these releases. The merge to `birdplane` triggers
  the production rebuild (merge doors: dependency bump, two-way).
- Proposal: audit run 2026-12-12; merge once required CI is green on the exact
  head carrying this entry.
- Decision: rule R1 (dependency PRs, level 3) in the installed register, kitchen
  release 9d0f05a2ae.
- Scope: this PR only; squash merge after green CI on the head; the Coolify
  deploy it triggers is checked afterwards and an exact revert is covered on
  failure.
- Rule: R1.
- Link: https://github.com/dasomji/birdplane/pull/26

## 2026-12-17 · Merge #27 (Vite 8.0.16 → 8.1.7) under R1

- Case: security sweep PR #27 lifts the catalog entry `vite` 8.0.16 → 8.1.7 (minor) in `pnpm-workspace.yaml` with the matching `pnpm-lock.yaml` changes (rolldown 1.0.3 → 1.1.8, exact-pinned `@oxc-project/types`). The commit hook also rewrote the `minimumReleaseAgeExclude` entries from single to double quotes; the parsed values are identical. Fixes GHSA-p4f5-76q4-ffq7 (Storybook's dev server exposes the affected Vite middleware on the network). No migration, configuration or environment change. Affected: only Daniel; the merge rebuilds production (~1.5 min of 502/503); bundle changes show on use; undone by an exact revert and rebuild.
- Proposal: audit run 2026-12-17; cross-family consequence check (Claude Opus) agreed and confirmed the R1 fit.
- Decision: rule R1 (dependency PRs, level 3) in the installed register, kitchen release 9d0f05a2ae.
- Scope: this PR only; squash merge after required CI is green on the exact head carrying this entry; the deploy it triggers is checked afterwards and an exact revert is covered on failure.
- Rule: R1.
- Link: https://github.com/dasomji/birdplane/pull/27
