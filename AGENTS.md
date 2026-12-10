# Birdplane agent routing

<!-- BEGIN BIRDPLANE FORK -->

<!-- BEGIN PLANE PROJECT -->

### Plane project

- Instance URL: https://plane.audiopoesis.com
- Workspace: Personal
- Workspace slug: personal
- Workspace ID: c51280e8-6121-4a07-b25a-244d6dc466b2
- Name: Birdplane
- Identifier: BIRD
- Project ID: a5b675f4-e0b9-41f8-9600-cf0ad45daeb6

<!-- END PLANE PROJECT -->

- [Development and isolated environments](docs/agents/development.md),
  [verification commands](docs/agents/verify.md), and [deployment recovery](docs/agents/deployment.md).
- [Fork GitHub targeting](docs/agents/fork-github.md): always use `--repo dasomji/birdplane`
  and base `birdplane`.
- [Glossary](GLOSSARY.md) and [decisions](docs/adr/), including the
  [fork ownership decision](docs/adr/0001-preserve-fork-boundaries-and-selected-releases.md).
- Complete the [upstream-update checklist](deployments/birdplane/upstream-update-checklist.md)
  before merging or deploying an upstream update; register each temporary workaround there.
- Follow [backup and Coolify diagnostic rules](deployments/birdplane/backups.md).
  Never use production Compose for previews/tests.

<!-- END BIRDPLANE FORK -->

Kitchen contract: v0

merge-commit-branches: sync/upstream-\*

[Inherited Plane guidance](docs/upstream/plane-agent-guide.md) is upstream content,
kept separate from Birdplane-owned contract guidance.
