# Birdplane development

Use the Node pin in `.mise.toml#node`, package manager in `package.json#packageManager`,
and Python/uv setup in `.github/workflows/birdplane-checks.yml#check-full`.
Install the workspace with `pnpm install --frozen-lockfile`. Docker with Compose
and Buildx is needed for the isolated harness (`scripts/kitchen/verify-app.mjs#main`).
Use a development Docker context; do not point verification at production.

## Isolated development stack

Run on any host satisfying those prerequisites. Do not use the inherited
`setup.sh` environment-file setup for verification. The disposable harness
owns its generated configuration, image, builder, database, network and cleanup
(`scripts/kitchen/verify-app.mjs#main`, `scripts/kitchen/verify-app.mjs#cleanup`).
Runtime/product data belongs outside the checkout; only ignored evidence belongs
under it. The data-isolation rationale is in [ADR 0002](../adr/0002-isolate-production-storage-from-verification.md).

The harness strips inherited application configuration and refuses local environment
files before starting (`scripts/kitchen/verify-app.mjs#main`). Destination checks
precede database connections (`scripts/kitchen/verify-app/verify_settings.py#db`,
`scripts/kitchen/verify-app/safety.mjs#assertDisposable`). Never weaken these guards
to reach a shared or production database. Limitations: this disposable database
setup does not test crash durability or scheduled beat execution.

For an isolated build, migration, seed and functional run that retains its stack:

```sh
pnpm verify:app --keep
```

Read the detailed log path printed by the command for its API/web origins, run
name and exact cleanup command (`scripts/kitchen/verify-app.mjs#main`). Use the
printed run name with the generated environment; do not create a checkout env file:

```sh
run=kitchen-verify-WORKTREEHASH-RUNID
runtime="$HOME/.local/share/kitchen/verify-app/$run"
docker compose --env-file "$runtime/compose.env" -p "$run" \
  -f scripts/kitchen/verify-app/compose.yml logs --tail 100 api worker
docker compose --env-file "$runtime/compose.env" -p "$run" \
  -f scripts/kitchen/verify-app/compose.yml run --rm --no-deps api \
  python manage.py migrate --noinput
pnpm verify:app --cleanup "$run"
```

Seeding requires an empty disposable database. Use **admin@test.com** and
**user@test.com**, both with password **password**, only in dev/test. The seed
creates a joined private project and withholds generated API tokens
(`scripts/kitchen/verify-app/seed.py#admin`, `scripts/kitchen/verify-app/seed.py#tokens`).
Never seed production or print the private runtime token file.

For ordinary application development, inject developer configuration with
`phase run 'pnpm dev'` after linking the repository to its Phase app. Limitation:
Phase linking/import/sync is still blocked in this migration; no claim that this
command is ready for the current checkout. The disposable harness supplies its
own synthetic configuration and does not need production secrets.

## Functional verification

Run `pnpm verify:app` after dependency installation. Its journeys exercise empty
database migrations, login refusal and success, project/default states, work-item
state changes, matching/excluding PQL, private-project isolation and MCP stdio
(`scripts/kitchen/verify-app.mjs#main`, `scripts/kitchen/verify-app/journeys.mjs#journeys`).
The journey result and requested cleanup both contribute to success
(`scripts/kitchen/verify-app/lifecycle.mjs#verify`). Run against a clean committed
head for handoff evidence; keep the SHA, result and log link in the PR.

For a blank startup page, inspect browser diagnostics before changing retry rules.
Only an observed same-origin Vite optimizer invalidation permits navigation within
the existing readiness budget (`scripts/kitchen/verify-app/browser.mjs#waitForLogin`).
Other blank pages fail; retain artifacts for diagnosis. Console/page/request
failures are bounded and query strings omitted by
`scripts/kitchen/verify-app/browser.mjs#observeBrowser`. Successful journeys do not
prove an error-free console.

The harness writes sanitized diagnostics, last-page HTML/screenshot, resources
and structured results to ignored evidence
(`scripts/kitchen/verify-app.mjs#main`). Its optional upload sends only the result
summary; `--upload` requires `--ticket`, with optional `--pr`. Visually review any
screenshot before separately uploading it. Keep textual results beside expiring
links. For a direct-thread migration, attach evidence to its PR without creating
a ticket.

`--keep` retains only this run; `--cleanup <run>` validates ownership and removes
its services, process, volume/network, image/builder and runtime directory
(`scripts/kitchen/verify-app.mjs#cleanup`). Never run shared-resource cleanup.

The real-browser startup regression suite runs in the journey harness. To diagnose
it while a retained runtime still exists:

```sh
VERIFY_BROWSER_PACKAGE="$runtime/browser/package.json" \
  node scripts/kitchen/run-tests.mjs scripts/kitchen/*.test.mjs scripts/kitchen/verify-app/*.test.mjs
```

All tests must pass without skipped/todo results
(`scripts/kitchen/run-tests.mjs#complete`). Coverage gaps and recommendations belong
in the [verification toolbox](verify.md).
