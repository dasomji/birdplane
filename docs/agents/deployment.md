# Deployment validation and recovery

Discover the live deployment from the repository remote with kitchen's
`find-production` skill before operating it. Repository configuration is an
input contract, not evidence of live settings. A merge can redeploy Plane and
its MCP service; the owning thread must check the actual deployed commit and
health. Merge permission comes from the installed trust register and Daniel's
scoped decisions, recorded in [the trust log](../trust-log.md).

Before an authorized rollout, take and restore-test backups as described in
[backup verification](../../deployments/birdplane/backups.md). Preserve all
external storage identities (`deployments/birdplane/compose.yml#volumes`). Do not
start previews/tests with production Compose or seed dev accounts there.

After rollout, verify migrations, existing record identities, uploads, web/API
and MCP health, and the behavior affected by the change. Use the actual deployment
history for the SHA; configuration alone does not establish health. Review logs
for migration, database and object-storage failures. A running container is not
proof of successful journeys.

For an application-code rollback, rebuild/redeploy the previous working commit
or an exact revert after checking schema compatibility. Preserve external volumes.
A revert does not restore lost data or undo live writes. Never restore an old
dump over new writes without a separate recovery decision. The
[storage ADR](../adr/0002-isolate-production-storage-from-verification.md) and
[legacy recovery procedure](../../deployments/birdplane/git-compose.md#rollback)
preserve the cutover/rollback details and measured platform gotchas.

For a rate-limit-only recovery, change only that setting on all backend consumers;
do not restore a database ([rate-limit procedure](../../deployments/birdplane/README.md#api-key-rate-limit)).
For object-storage image rollback, preserve the pre-switch archive and reconcile
later uploads ([Silo recovery](../../deployments/birdplane/upstream-update-checklist.md#minio-release-image-unavailable)).

Read authorization, webhook destination trust, public API/MCP compatibility,
schema/data changes, production configuration and destructive cleanup as explicit
consequence boundaries. A green check does not authorize secrets/data/spend
operations. Verification or trust-policy edits cannot approve themselves; the
orchestrating thread reviews this migration and handles any permitted merge.
