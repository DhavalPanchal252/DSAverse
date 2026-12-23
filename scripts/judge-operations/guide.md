# Milestone 54.6.8 — Judge Data Retention, Monitoring & Operational Reliability

Prerequisite: 54.6.6 R1 (106 enrolled private contracts) on top of 54.6.7. GitHub master 6f2748e0aac7220f1557d51456dc51e4f69dc774 was verified against the preceding scalability files; the local R1 package is the prerequisite until committed. The guarded installer checks those actual files, not a guessed commit date.

## What this ships

- Operator-only status, archive-review and bounded repair routes behind a **separate** bearer secret. Runner credentials, student cookies and browsers do not grant operator access. HTTPS required outside local loopback. No student-code export, source/digest, account identifiers, private tests or credentials in reports.
- Read-only status: opted-in judge configuration, latest release enrollment, matching fresh and stale runners, queue counts and delay, exhausted and retryable leases, cancellation holds, anomalous leases, recent outcomes, hard capacity budget, headroom and estimated full days. Snapshot values are observational, not an atomic cross-query measurement; concurrent writes can change counts. Runway is a simple retained headroom / previous 24-hour admissions estimate, not a performance guarantee.
- Explicit, separate archive-review report: count terminal submissions whose creation and update times are both at least N days old and have no active or held lease; aggregate per-user pressure; observed total and capacity counter from the same query. Default review age is **14 days**, selectable 7–365. This is a planning threshold, not a deletion period. Per-user review scans tracked history, so run it only as needed.
- Default preservation: **no automatic purge, archive export, source redaction, receipt removal or quota relaxation**. All previous hard quotas stay enforced. If the retained limit is reached, new submissions remain blocked rather than silently discarding history. To sustain 6,000 submissions/day under the existing 120,000 global cap, review headroom early (about 20 days from empty at that rate without archival). A future separately approved, verified archival/restore policy is necessary to reclaim capacity, preserve history and maintain receipt idempotency. Do not manually delete submissions.
- Optional maintenance: explicit operator command and server opt-in repair. Per request, limit 1–100 rows **per category** (at most 300 total). Queue-expired jobs and exhausted/over-age expired running jobs receive the same judge-error resolution as the current scheduler; expired cancelled holds free their slots while keeping the cancelled result. Retryable jobs, valid leases, suspicious/incomplete lease states and terminal history remain intact. Repair never rewrites creation dates, attempts, source, request IDs, account or learning data. It never deletes any submission. D1 uses a transactional batch. If the response is lost, review status and safely repeat the idempotent repair; the command may already have committed.
- Monitoring CLI: one-shot or a read-only watch that polls at 300 seconds by default (60–3600 configurable). Exit code 2 for critical one-shot status alerts, 1 for command/transport failure. Watch prints one bounded JSON line at a time and reports unreachable API; it never repairs automatically. Ctrl+C to stop. Use trusted operator logs and avoid frequent polling outside lessons: D1 requests and row reads may be metered.
- Migration 0006 adds two partial indexes for review and sparse lease anomalies, no row rewrites. Existing student and runner paths work without it; the retention route requires it. No environment settings, secrets, frontend, problem contracts, scheduler, Docker sandbox, user data or cloud bindings are modified.

## Install (Windows PowerShell)

Stop dev servers first, keep a clean baseline and back up important data. Follow the ZIP instructions:

```powershell
Set-Location D:\DSAverse
node scripts/judge-operations/install.mjs --check
node scripts/judge-operations/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

The installer backs up and verifies changed code, runs the entire regression suite and rolls back its code changes if a test fails. It does **not** run the database migration. The explicit --local command applies the additive index migration only to your local D1; review Wrangler output and confirm the intended local database. Stop at any error. No remote database, deploy or live activation is performed.

## Local operator-only rehearsal

The feature is disabled until a separate 32-byte random operations token is configured. Do not reuse the runner token, GitHub secret, or any student credentials. The judge itself can stay disabled. Before configuring a token, verify that apps/api/.dev.vars is a local ignored file and is not already tracked. Never commit or share it. Do not overwrite its existing content. In a PowerShell terminal from the project root:

```powershell
$path = "apps/api/.dev.vars"
if (!(Test-Path -LiteralPath $path)) { throw "Create your private local .dev.vars first" }
git check-ignore -q -- $path
if ($LASTEXITCODE -ne 0) { throw ".dev.vars must be ignored and untracked" }
if (Select-String -LiteralPath $path -Pattern '^\s*JUDGE_OPERATIONS_TOKEN\s*=' -Quiet) { throw "Token already configured; keep it and load it securely instead" }
$env:JUDGE_OPERATIONS_TOKEN = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"
Add-Content -LiteralPath $path -Value ("`r`nJUDGE_OPERATIONS_TOKEN=" + $env:JUDGE_OPERATIONS_TOKEN)
$env:DSAVERSE_JUDGE_URL = "http://127.0.0.1:8787"
```

Restart Wrangler after creating the local secret. Keep the terminal environment or load the existing value without displaying it:

```powershell
$line = @(Get-Content -LiteralPath "apps/api/.dev.vars" | Where-Object { $_ -match '^JUDGE_OPERATIONS_TOKEN=[A-Za-z0-9_-]{43,128}$' })
if ($line.Count -ne 1) { throw "Expected exactly one unquoted operations token" }
$env:JUDGE_OPERATIONS_TOKEN = $line[0].Substring("JUDGE_OPERATIONS_TOKEN=".Length)
$env:DSAVERSE_JUDGE_URL = "http://127.0.0.1:8787"
node scripts/judge-operations/ops.mjs status
node scripts/judge-operations/ops.mjs retention 14
```

These commands are read-only. Expected for a new local database: retained may be 0, review eligible may be 0, and judgeEnabled may be false (normal when secure judging is intentionally disabled). Watch is optional:

```powershell
node scripts/judge-operations/ops.mjs watch 300
```

If you want to rehearse repair on **local synthetic jobs**, explicitly configure JUDGE_OPERATIONS_REPAIR=true in the private API configuration and restart Wrangler. Read status first. If there are eligible expired jobs, manually run:

```powershell
node scripts/judge-operations/ops.mjs repair --confirm-expired-only 50
```

Do not enable repair in a real classroom before reviewing the policy, verifying the remote storage setup, and testing on staging. Remove the repair flag afterwards. The command deliberately refuses to repair suspicious lease anomalies, and no mode touches valid leases. Alerts such as no-ready-runner, queue-delay, lease-anomaly, history-pressure, history-runway and history-limit require operator investigation. Do not activate real judge infrastructure simply to see monitoring results.

## Operational release gate

Before real rollout: confirm a trusted HTTPS Worker origin, distinct secret management, real gVisor isolation and realistic load, protected backups and a restore exercise on a separate/staging database. For D1 recovery see https://developers.cloudflare.com/d1/reference/time-travel/ and for transactional batch semantics see https://developers.cloudflare.com/d1/worker-api/d1-database/. Recovery of a whole database is not a substitute for a separately verified archival and individual receipt-restore policy. Never restore a live database without accounting for student changes after the restore point. Retention automation and remote deployment are intentionally not enabled by this milestone.
