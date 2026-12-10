# 0003 — Preserve Django upgrade compatibility fixes

- Date: 2026-12-10
- Status: accepted extraction from the completed Django upgrade plan.

## Context and decision

Retire the completed Django upgrade plan rather than retain
its contradictory pre-upgrade state and unchecked execution plan. The original
research and historical run results remain in Git history at
[e0af11f](https://github.com/dasomji/birdplane/blob/e0af11fa37d82256deb3eee2b7068aa344f9de14/apps/api/docs/django-5.2-migration-plan.md).

Keep the debug-toolbar URL include conditional on actual app installation: test
settings can enable debugging without installing the toolbar's models
(`apps/api/plane/urls.py#urlpatterns`). Preserve the M2M normalization migration
as upgrade history rather than deleting it because it performs no application
feature change
(`apps/api/plane/db/migrations/0122_alter_draftissue_assignees_alter_issue_assignees_and_more.py#Migration`).

Authentication tests must not share throttle state: retain their automatic cache
reset (`apps/api/plane/tests/contract/app/test_authentication.py#_reset_auth_throttle_cache`).
Avoid combining unrelated OpenTelemetry or timezone-library rewrites with a
framework upgrade; the old plan deferred these to keep verification attributable.
That historical deferral is not a permanent ban or a claim that they remain open.

## Consequences

Read dependency pins from the requirements files, and verify migrations, boot and
pytest through `scripts/kitchen/check-full.mjs#phases`; historical counts never
certify the current head. Reverting code does not authorize restoring an old
database over new writes. Use the [storage boundary](0002-isolate-production-storage-from-verification.md)
and [recovery guide](../agents/deployment.md) for a separately authorized recovery.
