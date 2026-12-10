# Birdplane

Birdplane is a community fork of [Plane](https://github.com/makeplane/plane),
with the Sikku MCP server included at [`apps/mcp`](apps/mcp). The source is
public at <https://github.com/dasomji/birdplane> and uses the same GNU Affero
General Public License v3 as Plane; see [LICENSE.txt](LICENSE.txt).

## Upstream alignment

Select reviewed stable Plane releases rather than following the moving preview
branch. Record each reviewed tag/commit in the update PR; the retained exemption
provenance is in `scripts/kitchen/upstream-exemptions.json#upstreamRef`. The
[fork ADR](docs/adr/0001-preserve-fork-boundaries-and-selected-releases.md) preserves
the rationale and historical ancestry. Source ancestry does not prove what is deployed.

Keep fork-specific components in `apps/mcp` and `deployments/birdplane` where
possible. Avoid broad renaming of upstream packages or database tables.
For every update, complete the
[upstream update checklist and temporary-fix review](deployments/birdplane/upstream-update-checklist.md).
Fetch upstream releases and merge a selected release into a review branch:

```sh
git remote add upstream https://github.com/makeplane/plane.git # once
git fetch upstream --tags
git switch -c sync/upstream-VERSION birdplane
git merge --no-ff vVERSION
```

Review release notes and migrations, test with a restored backup, and upgrade
all upstream image versions together. Pin production builds to a reviewed commit.
Do not merge upstream's moving preview branch directly into production.

## Deployment

See [`deployments/birdplane/README.md`](deployments/birdplane/README.md).
Discover live deployment settings through the platform before operating them.
The Compose input is `deployments/birdplane/compose.yml#services`; never use
its production storage for previews. Filter semantics and recurrence workflows
are maintained in the [filter guide](deployments/birdplane/filters.md) and
[recurrence guide](deployments/birdplane/recurrence.md).

## Agent development

Use the [development guide](docs/agents/development.md) for isolated environments,
[verification guide](docs/agents/verify.md) for checks, [deployment recovery](docs/agents/deployment.md)
for review boundaries, and [GitHub targeting](docs/agents/fork-github.md) for fork
operations. Shared terms live in [GLOSSARY.md](GLOSSARY.md); consequential choices
live in [ADRs](docs/adr/). These guides do not authorize production operations.

Birdplane changes product branding while retaining upstream `@plane/*` packages,
Python `plane` modules, API routes/headers, environment and database values, and
asset paths. PQL and upstream commercial product names retain their provider names.
