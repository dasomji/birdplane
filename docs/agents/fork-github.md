# Target the fork in GitHub operations

Historical CLI limitation: during BIRD-34 setup, `gh` without a configured default
resolved upstream `makeplane/plane`, whose default is `preview`. Setup has since
set the local default to the fork; another clone/worktree may not share that
configuration. Do not infer GitHub targeting from the checked-out branch.

Use explicit targeting for every operation:

```sh
gh repo view dasomji/birdplane --json nameWithOwner,defaultBranchRef
gh pr list --repo dasomji/birdplane --base birdplane
```

For an authorized PR creation, pass `--repo dasomji/birdplane --base birdplane`.
You can also configure `gh repo set-default dasomji/birdplane` in the clone,
then inspect with `gh repo set-default --view`; keep explicit flags in scripts.
The fork's default/release branch is **birdplane**, never `main` or `preview`.
Do not create a synthetic `main` or rename the release branch to satisfy tooling.

The inherited workflows
[pull-request-build-lint-api.yml](../../.github/workflows/pull-request-build-lint-api.yml)
and [pull-request-build-lint-web-apps.yml](../../.github/workflows/pull-request-build-lint-web-apps.yml)
have their own targets and reviewer/draft conditions (read each file’s `pull_request` and `jobs` keys). They are not
the fork's complete check gate. Preserve upstream workflows; use the fork's
[verification guide](verify.md) to identify actual checks and blocked coverage.
A historical focused green run does not certify the current complete gate.

A merge can trigger production deployment; discover live auto-deploy and preview
settings before an authorized rollout. Follow [deployment recovery](deployment.md),
preserve external storage (`deployments/birdplane/compose.yml#volumes`), and do
not trigger a deploy as an exploratory check. Branch protection is intentionally
absent; the owning merge workflow checks CI/reviews on the exact head. Daniel's
[trust precedents](../trust-log.md) do not authorize a new self-merge.
