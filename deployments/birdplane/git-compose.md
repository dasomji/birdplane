# Git-connected deployment procedure

Discover the live application, branch, status and domains through the platforms
before operating them; this guide is not an inventory of current production.
Use `deployments/birdplane/compose.yml#services` as the deployment input. The
storage rationale is in [ADR 0002](../../docs/adr/0002-isolate-production-storage-from-verification.md).

## Configuration and platform limitations

Select the repository default branch through the authorized GitHub App. Keep
PR previews disabled for a definition with external production storage. Read
build contexts, Dockerfiles and image references from
`deployments/birdplane/compose.yml#services`, and preserve resource names from
`deployments/birdplane/compose.yml#volumes` and `deployments/birdplane/compose.yml#networks`.
The backend consumers must use the same reviewed build.

Set `BIRDPLANE_APPLICATION_UUID` and `BIRDPLANE_APPLICATION_ID` from the actual
application identity; these supply monitoring labels in
`deployments/birdplane/compose.yml#services`. Keep credentials private. Import,
compare and sync through Phase only under the task's specific authorization;
this migration defers Phase setup. Keep Inject Build Args to Dockerfile off so
runtime values do not become image build arguments.

Historical platform limitations (recheck the installed platform; the repository
cannot enforce these observations): the normal Compose parser rewrote external
mounts, so this definition needs Raw Compose Deployment. Compose interpolation
needed build-time as well as runtime variable availability. Preserve the separate
MCP route's higher priority when sharing a domain. A missing external volume must
fail rather than create an empty installation.

Object storage rollback requires care: the configured Silo image is pinned in
`deployments/birdplane/compose.yml#minio`. The old MinIO source build remains in
`deployments/birdplane/Dockerfile.minio#MINIO_RELEASE` for legacy rollback. A new
storage binary may update metadata; preserve the pre-switch uploads archive and
reconcile later writes as described in the
[temporary-fix register](upstream-update-checklist.md#minio-release-image-unavailable).

## Migration

1. Save the existing resource configuration, generated Compose, environment,
   routes, and volume identities privately.
2. Take a fresh PostgreSQL custom-format dump and export uploads with an object
   manifest. Verify the exported dump checksum, restore with
   `pg_restore --exit-on-error` into a separate database, and verify every upload
   checksum. Restore the downloaded file, not just the server-side dump; follow
   [backup transfer and verification](backups.md). Record workspace, project,
   and issue identities.
3. Create the Git-connected application with Auto Deploy and previews disabled.
   Supply the unchanged credentials and environment values through the approved Phase workflow. Inspect its parsed
   volumes before starting any container.
4. Build and create the replacement containers without starting them. Temporarily
   set Coolify's Custom Start Command to
   `docker compose --env-file .env --project-directory . -f deployments/birdplane/compose.yml create`.
   Explicit relative paths avoid this Coolify version injecting a host-only env
   path into the build helper. Keep the existing production stack running while
   images build.
5. Before cutover, take a final backup and record identities again. Stop the old
   stack without deleting its resource or volumes. Confirm its database process
   has stopped before starting the replacement database on the same volume.
6. Clear the temporary Custom Start Command and
   deploy the replacement application. Verify migrations, existing records,
   uploads, API/MCP health, and workspace layout/grouping controls.
7. Enable Auto Deploy for `birdplane` and verify a real GitHub push causes a
   deployment of that commit. Retain the stopped old resource for rollback.

## Rollback

Historical recovery context follows; verify the retained resource and image
snapshots before using it. It is not a claim that the old resource still exists.

Stop the replacement application before restarting the old stack. Preserve all
external volumes and use the privately saved original configuration. Do not run
both databases against the same volume. Do not delete the old resource or its
volumes while it remains the rollback path. An application rollback must also
account for any new schema migrations; restoring an old dump over live writes
requires a separate recovery decision.

This Coolify version queues Docker image cleanup when stopping a service. The
old resource's configuration and volumes survive, but its locally built image
tags may need rebuilding before restart. Rebuild the web from
`74965ca1faa7c034dc4b79317cc4253105bff121` and backend from
`0510b75a043c291cb6a4be700aca160dba0858e4`, using their Dockerfiles and original
image tags recorded in the private configuration snapshot. Build
`Dockerfile.minio` and tag that same release as
`minio/minio:RELEASE.2025-09-07T16-13-09Z` for the legacy definition. Verify those
images exist before stopping the replacement; avoid a lifecycle operation that
prunes them during rollback.

For upstream upgrades, retain the existing
[upstream update checklist](upstream-update-checklist.md) and test with a restored
backup before merging to the auto-deployed release branch.

For isolated development use the [development guide](../../docs/agents/development.md)
and [verification guide](../../docs/agents/verify.md). The
[storage ADR](../../docs/adr/0002-isolate-production-storage-from-verification.md)
records why external production storage cannot be a preview/test harness.
