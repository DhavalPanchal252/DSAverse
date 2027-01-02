# Milestone 54.8.4 — Student pilot and production reliability audit

**Prerequisite:** 54.8.3 Arena Compiler Performance Optimization; GitHub release `87b935e72ef37766a726746609a0bc1064930ff2`. This milestone adds three local audit scripts only. It does not change the frontend, API, database schema, deployment configuration, registration limits, authentication, private judge, or student data. No new dependencies, paid products, migrations, secrets or cloud deployment are required.

## 1. Install

From PowerShell, stop the dev server first:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Student_Pilot_Reliability_Milestone_54_8_4.zip" -DestinationPath . -Force
node scripts/student-pilot-install/install.mjs --check
node scripts/student-pilot-install/install.mjs
git status --short
```

The hash-checked installer adds the audit source files and runs the reviewed regression suite. It automatically removes its new source files if tests fail. If preflight reports unexpected source changes, do not override them; compare with the GitHub baseline.

The audit is not part of the browser bundle. **Do not redeploy merely to install this tool.** Review and commit only the new scripts and installer folder if desired:

```powershell
git add -- scripts/student-pilot scripts/student-pilot-install
git diff --cached --stat
git commit -m "Add student pilot reliability audit (54.8.4)"
git push origin master
```

Keep this new commit distinct from the last deployed release. Do not edit the existing deployment plan's releaseCommit unless performing a separately reviewed deployment.

## 2. Run the local capacity simulation

```powershell
node scripts/student-pilot/local-burst.mjs 20 --confirm-local-only
```

Run the large synthetic cohort when your laptop is idle (the duration depends on the machine; no internet or live instance is used):

```powershell
$report = "$HOME\dsaverse-pilot-local-300.json"
node scripts/student-pilot/local-burst.mjs 300 --confirm-local-only | Out-File -FilePath $report -Encoding utf8
if ($LASTEXITCODE -ne 0) { throw "Local audit failed; stop" }
node scripts/student-pilot/budget.mjs forecast "$report"
```

Accepted cohort sizes: 20, 50, 100, 300. The local Miniflare Worker uses the real bundled DSAverse API, its compatibility date, migrations 0001–0009, and a throwaway D1 database seeded with synthetic users and sessions. Real OAuth, production URL, actual student data, and remote bindings are not used; attempted outbound network requests are blocked. No need to run `pnpm dev` or connect Wrangler to a cloud account. At most 30 synthetic learner flows are active simultaneously by default; this is a bounded local workload across the cohort, **not 300 real simultaneous browser sessions or an exam load test**.

Each learner starts with 20 progress entries, eight synthetic drafts and four activity events. The workload exercises session lookup, initial and conditional progress reads, workspace feeds, three-edit progress batch, draft and custom cases sync, a batch of three run events, receipt replay after a newer edit, stale revision conflict handling, denial of a mismatched account header, a locally injected database error returning 503, and recovery reads. Reports contain only aggregate local measurements, not actual student identifiers or source. The synthetic quota-like fault is not an actual Cloudflare quota limit test. Existing offline-outbox and browser-state regression tests also run as part of installation.

D1 row metadata is collected only inside the local test bundle. For the unique/one-row reads, first() is represented by all()[0] to obtain local metadata. Row estimates differ from actual billed Cloudflare metrics, may vary with indexes, storage age or query patterns, and are not a billing guarantee. Local database byte metrics may be null if SQLite page PRAGMAs are unavailable; do not substitute them for real dashboard storage.

## 3. Interpret the forecast

The three scenario families estimate 20, 50, 100 and 300 learners using the observed synthetic API requests/rows per action group. Typical: eight active hours, one tab, 10-minute refresh interval, eight progress batches (three mutations each), 12 draft saves, four case saves, five event batches (three events each), and one recovery bundle. Heavy-focus variant uses a five-minute refresh interval. Two-tab variant doubles startup and periodic refreshes. All include a 25% arithmetic buffer; compare to 70% of published limits, preserving 30% planning headroom. These are assumptions, not measured student habits, worst-case guarantees or permission to increase the enrollment cap. Reconnects, manual sync, multiple devices, reloads, OAuth, guests, old data and other Workers can change the actual totals.

Cloudflare's documented free limits (reviewed January 2, 2027):
- Workers invocations: 100,000/day, 10 ms CPU/invocation.
- Cloudflare D1 account: 5,000,000 rows read/day, 100,000 rows written/day.
- D1 per database: 500 MB; total account storage: 5 GB. Production DB may become constrained by its own 500 MB limit long before account storage reaches 5 GB.
- Free static asset requests do not use the Worker invocation quota when served directly; DSAverse compiler assets use this route. API requests count; hitting Worker quota can return 429; hitting D1 quota can fail database operations.

Official references (confirm before each rollout):
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/

## 4. Collect real evidence during the current 20-student pilot

Invite a small group within existing registration limits (20 accounts total, at most 10 new/day). Do not share credentials, personal notes, screenshots of actual student answers or private data. Keep the actual limit unchanged. Guest study can continue, but guest activity is not a signed-in learner-day.

Collect THREE consecutive complete UTC days, ending within the last seven days. In India each UTC day is 05:30 IST to 05:30 IST the following day. Cloudflare dashboard metrics are account-dependent; select exact UTC intervals and record aggregate numbers, not screenshots containing account tokens.

- Workers: **Workers & Pages** → Metrics/Analytics for invocation totals and errors. Use total account Workers requests, including any other Worker usage (not just this app).
- D1: **Storage & Databases** → D1 → dsaverse-free → Analytics for rows read/written and database size; use account-wide row totals across all D1 databases and storage across all D1 databases. Database and account bytes: convert dashboard MB/GB to bytes using decimal units, or use exact bytes if shown.
- Distinct active signed-in students: count via voluntary aggregate pilot attendance or participation logs. Do not equate number of registered accounts or sessions with daily active users; record only the count.
- Unexpected API failures (server/storage/CPU errors and quota 429s, not expected 304/401/validation responses): investigate dashboard errors and pilot reports. Enter null if unavailable. Data loss incidents: actual reports of lost edits, not routine unsynced changes that recover.
- Worker CPU: review CPU-time distribution, request failures and latency against free limits; only mark the review passed if no recurring CPU limit, quota or degraded behavior. Local wall-clock timings are not Worker CPU time.

In the app, verify existing GitHub and Google users can sign in; one learner never sees another learner's data; roadmap notes and Arena drafts/custom cases persist across navigation/reload; deliberately disconnect network on a synthetic draft and verify retry after reconnect; public compiler runs again much faster without editing on a warm tab; and mobile and lower-memory student devices are usable. Do not use production load generators or deliberately consume real quotas. Do not enable the private judge. No live quota exhaustion or real cross-device responsiveness is verified automatically by the audit.

## 5. Gate the next enrollment stage

Create a private aggregate evidence file outside Git:

```powershell
$observation = "$HOME\dsaverse-pilot-observations.json"
node scripts/student-pilot/budget.mjs template 20 | Out-File -FilePath $observation -Encoding utf8
notepad $observation
```

Fill each null with the actual observation. Leave unknown fields null (the gate rejects incomplete data). Set a check true only after observing it in the real app; false means failed or uncertain. Use YYYY-MM-DD strings for the completed UTC days. Never enter account credentials, emails, student code or personal information. Keep the file private. Then run:

```powershell
node scripts/student-pilot/budget.mjs assess "$observation"
```

- **HOLD** (exit 2): no expansion. Review blockers, address errors and collect more evidence.
- **Invalid / missing evidence** (exit 1): no expansion. Correct input, do not guess.
- **REVIEW_READY** (exit 0): review the numbers and actual production experience before deciding on the next stage. It is not a deployment command or a guarantee of capacity.

Each day requires at least 60% of the current enrollment cap to be active (12 of 20, 30 of 50, 60 of 100). This deliberately avoids extrapolating a two-person pilot. Forecast the next stage using per-day account totals × target / active learners × 1.25, rather than assuming every registered account was active; this conservatively scales other account traffic too. Database storage is separately scaled by next cap / registered accounts × 1.25, then combined with other D1 storage. This is a snapshot planning estimate; sustained growth may still fill the DB, so compare daily trends. All actual and projected metrics must stay at/below 70% of documented limits. A failed real-app check, unexpected API failures, data loss, sparse activity or projected quota breach blocks progression. Stage order is 20 → 50 → 100 → 300, without automatic enrollment changes.

## 6. What remains outside this milestone

- Measure actual production free-tier usage and real student device/network performance during the pilot.
- Optimize only confirmed hot paths (e.g. sync frequency, batching, archive/retention decisions), with state-preservation tests before redeployment.
- Secure private judge, trusted coding-exam submission grading, online quiz infrastructure and full proctoring are separate work. Browser C++ practice with public sample tests is not a secure exam judge; a local cohort API test is not proof that 300 concurrent proctored examinations can run free.

## Verification record

- Baseline: GitHub master `87b935e72ef37766a726746609a0bc1064930ff2`, changed files retrieved at that commit with Git blob hash checks.
- Installer suite: **436/436 tests passed**, 0 failed (428 prior tests plus eight added).
- Real local compatibility-date Worker/D1: 20-learner suite passed; 300-learner scenario completed **6,900** requests across a bounded concurrency of 30, including expected 304/409 and injected 503 responses, and passed all functional assertions. Elapsed 114.37s on the test machine, not production throughput or CPU measurement. No hosted load was generated. The local database page-count PRAGMA was unavailable; storage gate requires dashboard observations.
- The included aggregate `verification-local-300.json` and `verification-forecast.json` capture that run and its projections. They contain no production metrics.
- Typical modeled daily projections (25% buffer; not a promise):

| Learners | Worker requests | D1 rows read | D1 rows written | Planning result |
|---:|---:|---:|---:|---|
| 20 | 5,625 | 44,665 | 8,775 | Within modeled daily ceilings |
| 50 | 14,063 | 111,661 | 21,938 | Within modeled daily ceilings |
| 100 | 28,125 | 223,321 | 43,875 | Within modeled daily ceilings |
| 300 | 84,375 | 669,963 | 131,625 | HOLD: request headroom and hard write limit exceeded |

At 300 learners, the five-minute refresh model projects 138,375 Worker requests/day; the two-tab variant projects 139,500. Both exceed the present Worker free daily limit. Therefore do not jump to 300 registrations based on this test. Storage, actual traffic, CPU, and hands-on login/sync/device checks are still required.
