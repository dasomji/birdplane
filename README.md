# Birdplane

Birdplane is a personal community fork of [Plane](https://github.com/makeplane/plane)
for project management. It is independent of Plane Cloud and upstream commercial
services. See [LICENSE.txt](LICENSE.txt) for the retained AGPL terms and notices.

Read [BIRDPLANE.md](BIRDPLANE.md) for fork boundaries and the selected-release
update strategy. Fork development, safe seeding and checks are maintained in the
[development guide](docs/agents/development.md), [verification toolbox](docs/agents/verify.md)
and [deployment recovery guide](docs/agents/deployment.md). Shared terms are in
[GLOSSARY.md](GLOSSARY.md), decisions in [ADRs](docs/adr/), and permissions in the
[trust log](docs/trust-log.md).

## Development and checks

Use the runtime pin in `.mise.toml#node` and package manager in
`package.json#packageManager`. Install with `pnpm install --frozen-lockfile`.
Follow the development guide for an isolated database, migrations and dev/test
accounts; inherited upstream setup instructions are not the fork verification
setup. Developer secrets belong in Phase. Limitation: Phase import/link/sync is
still unresolved in this contract migration.

```sh
pnpm check:fast
pnpm check:full
pnpm verify:app
```

Coverage, rough cost, diagnostics and declared gaps are in the toolbox, enforced
by `scripts/kitchen/check-fast.mjs#selection`, `scripts/kitchen/check-full.mjs#phases`
and `scripts/kitchen/verify-app.mjs#main`.

## Contributing and compatibility

Use explicit fork targeting with base `birdplane`; see [GitHub targeting](docs/agents/fork-github.md).
Preserve upstream package/module/API and stored identities when changing branding
([fork decision](docs/adr/0001-preserve-fork-boundaries-and-selected-releases.md)).
Keep upstream notices, licenses and maintained product guidance. The marked
[inherited agent guide](docs/upstream/plane-agent-guide.md) describes upstream
workflows; the lean [AGENTS.md](AGENTS.md) routes fork work.

Report fork issues to [dasomji/birdplane](https://github.com/dasomji/birdplane/issues).
Upstream [product documentation](https://docs.plane.so/) and
[developer documentation](https://developers.plane.so/) remain external references.

## Attribution and license

Birdplane is based on work by Plane Software, Inc. and contributors. Original
copyright notices and license terms are preserved. See [LICENSE.txt](LICENSE.txt)
and the license headers in individual files.
