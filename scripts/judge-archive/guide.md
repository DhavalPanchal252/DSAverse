# Milestone 54.6.9 — Secure Submission Archival & Recovery

Prerequisite: 54.6.8, including the corrected 54.6.6 R1 and 54.6.7. GitHub master commit 97b1db88211b070a3b2fd33ee0988f2bbef5400f was verified against the installed baseline. No GitHub, cloud, R2 bucket, secret or remote D1 change is performed by installation.

## What is archived and what is preserved

Only source code for older terminal submissions is moved into an operator-provisioned private R2 bucket. The D1 row, account ownership, problem and suite, verdict, timestamps, source SHA-256, attempts, lease receipt, request ID, progress, notes, drafts, saved test cases and UI state remain. Active jobs and held cancellations are excluded. By default a review is 14 days, with an explicit 7–365-day range. Both creation and update dates must be old enough. No submission rows or archive objects are deleted.

A separate archive operator bearer token is required; learner/runner/monitoring credentials cannot authenticate. No source appears in archive operation reports. The authorized student's existing receipt detail and request replay endpoints resolve archived source transparently. History lists remain metadata-only; a changed submission using the same request ID still conflicts. Missing objects, wrong encryption keys, and tampering fail closed with an unavailable response instead of returning fake/empty code or inserting a duplicate receipt.

The Worker encrypts source using AES-256-GCM and a fresh random nonce, binds the ciphertext to the receipt/account/hash/object key via authenticated data, and uses conditional create with a random opaque object key. It reads and decrypts the object and checks the exact source/hash before an atomic conditional D1 pointer update clears the hot source. A second read reconciles the actual D1 pointer (D1 trigger write counts can differ from SQLite). Archive counts transition atomically with the pointer. Uncertain writes or competing operations may leave encrypted orphan copies; this is intentional. Do not automatically delete those objects. R2 and D1 are **not** one distributed transaction. Do not consider readback to be an independent backup.

Verify scans bounded pages of archived receipts; the cursor is a receipt UUID (not a learner identity). Pause archive writes while doing a comprehensive verification, then walk every cursor to null. Individual restore accepts a receipt UUID, verifies/decrypts the object, and atomically rehydrates the original source subject to hot limits. The encrypted object remains intact. Restoration does not change verdicts or submission timestamps.

## Capacity model

Defaults and all scheduling/rate quotas remain the 54.6.8 policy unless explicitly opted in. Archival is separate from capacity expansion. With the private classroom configuration and JUDGE_ARCHIVE_CAPACITY=true, existing 120,000 global / 3,000 per-user retained limits become **hot source** limits, while total receipt counts remain hard-bounded at 480,000 global / 12,000 per user. Existing active queue and daily limits remain 600 and 7,500. The ops status history limit is the total receipt limit in expanded mode; its separate sourceCapacity field and hot-pressure/hot-runway/hot-limit alerts show the hot-source budget. Archive plan reports both hot and total counts. Older builds do not understand archived source pointers.

These are count limits, not bytes/GB guarantees. Removing hot source allows D1 pages to be reused but does not guarantee immediate physical file/billing reduction. Cloud R2/D1 storage, requests and reads can incur costs; the expanded receipt cap is a policy guard, not a free-tier promise. At 6,000 daily submissions, 480,000 total receipts is at most ~80 days from an empty database with no receipt reclamation. No automatic job, object cleanup, archive schedule, source retention expiration or receipt purge is implemented. An archive call handles up to five rows; manual repeated calls are intentionally bounded and not a full automated 6,000/day production maintenance workflow.

## Install on Windows

Stop your local dev processes first. Keep a clean Git baseline and protect/back up all important data. From the root:

```powershell
Set-Location D:\DSAverse
node scripts/judge-archive/install.mjs --check
node scripts/judge-archive/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

The installer verifies hashes, backs up changed source and runs regressions; failure rolls back source only. The separate local migration adds the nullable source pointer/timestamp, indexes, guards and counter table. Existing rows remain hot and are untouched; no archive operation occurs. Stop on any error. Do not use --remote. Do not put any secrets into Git or the frontend.

## Disposable end-to-end rehearsal (recommended)

No R2 account/bucket, token or key configuration needed. This bundles the Worker and executes it with disposable local Miniflare D1 and private R2; synthetic code is never executed.

```powershell
Set-Location D:\DSAverse
$bundle = Join-Path $env:TEMP "dsaverse-archive-rehearsal"
pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --outdir "$bundle"
node scripts/judge-archive/worker-smoke.mjs "$bundle\index.js"
```

The expected final line begins MINIFLARE — PASS. This is not a remote R2 or production security test. The normal student app still works with no configured archive storage and no flags. Your existing operations status remains usable.

## Staging/production prerequisites (do not activate by default)

Explicitly plan and provision a private R2 bucket for each environment; do not enable public access, public URLs, lifecycle expiry, or untrusted writes. Do not use the same bucket across staging and production. Add a JUDGE_SOURCE_ARCHIVE binding in the staged Worker configuration only after the bucket is authorized, using Cloudflare's R2 binding syntax (https://developers.cloudflare.com/r2/api/workers/workers-api-reference/). The ZIP does not edit wrangler.jsonc or create any buckets.

Configure distinct high-entropy secrets:

- JUDGE_ARCHIVE_TOKEN: generated 32-byte base64url bearer token, distinct from monitoring and runner tokens, kept only in the protected operator/API environments.
- JUDGE_ARCHIVE_KEY: separately generated **32-byte hex key**, exactly 64 lowercase hex digits; keep a protected independent key backup and test key recovery. Worker needs this key for all archived detail reads even if archive writes are later disabled. Do not expose the key to the operator CLI or student application. Key rotation/key rings are not implemented: losing or replacing the original key can make old code unrecoverable.
- JUDGE_ARCHIVE_RECLAIM=true: explicit write opt-in after staged readback and restore testing.
- JUDGE_ARCHIVE_RESTORE=true: optional explicit restore opt-in.
- JUDGE_ARCHIVE_CAPACITY=true: separate opt-in only after archive configuration, counters and staged classroom testing are verified.

The source archive CLI accepts DSAVERSE_JUDGE_URL (trusted HTTPS origin, HTTP loopback only) and JUDGE_ARCHIVE_TOKEN. Configure them in the same terminal that runs commands. Once configured, start with read-only:

```powershell
node scripts/judge-archive/archive.mjs plan 14
node scripts/judge-archive/archive.mjs verify 10
```

Pass a returned non-null verification cursor as the third argument to the verify command to continue reading. When an authorized operator has reviewed the plan and verified recovery, the explicit staging-only commands are:

```powershell
node scripts/judge-archive/archive.mjs apply 14 5 --confirm-verified-source-only
node scripts/judge-archive/archive.mjs restore "RECEIPT-UUID" --confirm-verified-source-only
```

Replace the placeholder with the actual authorized receipt UUID. Inspect the aggregate report after each batch; stop on failed/uncertain results, re-check plan and verification. No receipt IDs except the verification cursor are returned in batch reports. Do not log credentials or code. User data deletion/privacy requests require a separate authorized lifecycle procedure; no automatic cleanup of old R2 copies is provided.

**Backup/recovery gate:** back up D1 metadata, encrypted objects and key separately and securely; recover a copy of all three in an isolated environment and verify source receipts before any real reclamation. Do not turn on archive reclamation if you have not verified that recovery procedure. Do not roll back to pre-54.6.9 application code once any source is archived: older code cannot transparently resolve R2 pointers. Disable writes instead, keep read bindings/key available, and use the verified recovery plan. Never restore a live D1 snapshot without accounting for student work created afterward. Document policy for orphan copies and account-deletion requests; never manually delete archive objects referenced by D1. Remote R2, D1 and gVisor load are still unverified.
