# Mobile and tablet audit

BIRD-29 fixes accidental horizontal list scrolling and responsive navigation,
headers, settings controls and side panels. It also fixes archive lists that
remain in their loading state after a direct visit.

Historical audit outputs remain in Git history, not in the working tree; keep
new run results in the PR and ignored evidence. The producers resolve their
output paths from the repository root (`deployments/birdplane/responsive-audit.mjs#out`,
`deployments/birdplane/verify-responsive.mjs#out`,
`deployments/birdplane/verify-scroll-surfaces.mjs#out`,
`deployments/birdplane/build-responsive-report.py#root`). Read actual viewports,
cases and report behavior from those producers rather than a historical count.

## Reproduce

Use a disposable local API/database, the web production build, and the live
collaboration service. Follow the repository's [verification guide](../../docs/agents/verify.md)
for the current verification contracts. Never run the fixture/audit against
production: layout selection can update the audit user's display preferences.
Use identical seeded data for a frozen original build and the changed build.
Choose and record both tested SHAs in the new run’s PR.

Install Playwright in your development tooling, or point `PLAYWRIGHT_MODULE` to
its ESM entry. The `AUDIT_FIXTURE` file must contain:

```json
{
  "cookieName": "sessionid",
  "cookie": "DISPOSABLE_LOCAL_SESSION_ONLY",
  "user": "USER_UUID",
  "projects": [
    {
      "id": "PROJECT_UUID",
      "cycle": "CYCLE_UUID",
      "module": "MODULE_UUID",
      "view": "PROJECT_VIEW_UUID",
      "issue": "ISSUE_UUID"
    }
  ],
  "view": "WORKSPACE_VIEW_UUID",
  "page": "PAGE_UUID",
  "archivedIssue": "ARCHIVED_ISSUE_UUID",
  "webhook": "DISABLED_WEBHOOK_UUID",
  "invitation": "INVITATION_UUID"
}
```

Fixture defaults are enforced by `deployments/birdplane/responsive-audit.mjs#w`.
The default workspace slug is `audit` and the detail identifier is `FLIGHTCTL-1`.
Seed long titles, labels, dates, assignees, cycles and modules. Set the invitation
token to `disposable-local-invitation`; do not accept it during the audit. Provide
an inactive webhook with a placeholder URL. Keep fixtures and session files
outside the repository and never embed them in the report or upload them.

Run from the repository root:

```bash
export AUDIT_FIXTURE=/tmp/disposable-audit/session.json
export PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs
export AUDIT_BASE_URL=http://localhost:18030
node deployments/birdplane/responsive-audit.mjs before

export AUDIT_BASE_URL=http://localhost:18031
node deployments/birdplane/responsive-audit.mjs after
node deployments/birdplane/verify-responsive.mjs
AUDIT_TOUCH=1 node deployments/birdplane/verify-responsive.mjs
node deployments/birdplane/verify-scroll-surfaces.mjs
python3 deployments/birdplane/build-responsive-report.py
```

Set `AUDIT_OUTPUT_DIR` to use another directory for **all four commands**. Relative
values resolve from the repository root; absolute values stay absolute. Each
command also retains its optional positional output directory, which takes
precedence over the environment variable (`responsive-audit.mjs before DIR`,
`verify-responsive.mjs DIR`, `verify-scroll-surfaces.mjs DIR`, and
`build-responsive-report.py DIR`). The report builder reads manifests/PNGs and
writes `report.html` in that same directory. Keep every override outside tracked
paths. Interaction-failure screenshots also go into the chosen output directory.

Use `--help` for usage and `--print-output-dir` for a dry run without fixtures,
Playwright or input files. For example:

```bash
node deployments/birdplane/responsive-audit.mjs before --print-output-dir
node deployments/birdplane/verify-responsive.mjs --print-output-dir
node deployments/birdplane/verify-scroll-surfaces.mjs --print-output-dir
python3 deployments/birdplane/build-responsive-report.py --print-output-dir
```

For a retake, set `AUDIT_CASES` to comma-separated case names. It replaces those
entries while preserving the other captures. Run captures for a given phase
sequentially, and keep the served build unchanged during each run.

The capture readiness contract (`deployments/birdplane/responsive-audit.mjs#settled`)
waits for fonts, network requests and finite animations, rejects page
and API errors, and requires collaborative editor content to be synced. Visually
review every pair after capture: these checks alone cannot distinguish all
loading placeholders from completed content. The original archive loaders are
an explicit exception because they persist after completed requests and an
additional wait; their after captures must show completed empty/content states.

Board/table/timeline surfaces, member and plan-comparison tables, and the tablet
editor toolbar intentionally support internal horizontal scrolling. Normal lists
and viewport-level content do not. The integrations route is unregistered in this
edition; the report records its 404 as unavailable. Separate admin/public-sharing
applications and paid-only feature content are outside this workspace web audit.

## Publish reviewed evidence

Review every PNG, every manifest and the HTML (including inline images) for
secrets and private data before upload. Links are public to their holders. Remove
sensitive material from upload copies, including unnecessary fixture token query
parameters; retain the originals outside git until sanitized uploads succeed.
Record UTC capture dates, both tested SHAs, routes/viewports, pass/fail counts,
notable findings and coverage limits in the PR because the links expire.

Historical evidence-service limitation (recheck the CLI before upload): it accepted
PNG/plain text and rejected HTML, JSON and archives. Copy reviewed HTML/JSON to a scratch directory outside the repository
with `.txt` appended, keeping their original formats; document any sanitization.
Readers download these files and remove the final `.txt` extension to open the
report offline or parse the manifests. Publish PNGs individually in a batch:

```bash
evidence check
evidence put /tmp/reviewed-audit/report.html.txt /tmp/reviewed-audit/*.json.txt \
  --ticket <ticket> --note "Reviewed responsive report and measurements" --markdown
evidence put .kitchen/evidence/responsive-audit/screenshots/*.png \
  --ticket <ticket> --note "Reviewed mobile/tablet comparisons" --markdown
```

Use the current ticket for subsequent audits. Each file must be under 100 MB.
For a large batch, publish a plain-text index mapping filenames to returned links
and checksums so each capture remains discoverable. Confirm returned links with
`curl -sI --fail URL`, then add the index, report and manifest links and their
expected 30-day expiry date to the PR's textual summary. Remove tracked proof
only after sanitized uploads and link checks succeed; never rewrite history.
