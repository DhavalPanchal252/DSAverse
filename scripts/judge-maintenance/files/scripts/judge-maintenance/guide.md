# Milestone 54.6.10 — Automated Judge Maintenance & Disaster Recovery

Requires installed 54.6.9 and local migration 0007. GitHub master was still at 54.6.8 (97b1db88211b070a3b2fd33ee0988f2bbef5400f) when this update was prepared; install the previous ZIP first if needed. This milestone adds no database migration, changes no frontend, no real cloud resources, and does not install or start a scheduler. It is safe to run the normal dev app with all new automation flags absent.

## What is implemented

- One-shot controller with read-only status mode, explicit run confirmation and independent disabled-by-default daily budgets.
- Single operator-host lock and persisted UTC-day reservations. Reserve before sending an archive or repair mutation. Never refund failed/skipped/unknown attempts. Lost reply, crash or verification failure holds the workflow for explicit review; no retry storm.
- Separate opt-in API endpoints for automatic archive. Bounded candidate preview returns opaque receipt UUID and a SHA-256 identity digest (no source, username or account ID). Controller checks each candidate has matching original, hot source in a verified independent SQLite snapshot. Apply accepts exactly these candidates; server checks proof, age, terminal status, lease state and CAS before clearing any source, after encrypted R2 readback. Missing candidates are skipped, never replaced with another source. This is a trust boundary for the authorized archive operator, not proof of physical backup by the server.
- Bounded expired-only repair through the existing operations API. It does not reset attempts or terminate retryable/live leases; readiness/anomaly checks protect against unsafe batches. Existing runner retries and fencing are unchanged. Recovery of a crashed VM or real Linux sandbox is not automated here.
- Offline rehearsal of a closed SQLite database snapshot plus independently copied encrypted R2 objects. Checks migration objects/columns, SQLite integrity/foreign keys, retained and archived counter accuracy, hashes of every hot source, authentication/decryption and exact source hash of every archived receipt. Publishes only aggregate counts and a signed short-lived seal in a protected local state directory. No raw source, user IDs or keys in the report. The seal binds the origin, capture time and snapshot bytes. Each run rehashes the SQLite snapshot and checks exact candidate source again. The offline verifier uses the same archive receipt recovery function as the Worker.
- Linux systemd templates and a safe configuration example. No timer is installed automatically.

## Local check (no new services, R2, credentials or backup data required)

Stop dev before the guarded install:

```powershell
Set-Location D:\DSAverse
node scripts/judge-maintenance/install.mjs --check
node scripts/judge-maintenance/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

There is no new migration. If you have not installed 54.6.9 yet, do that first and apply 0007 locally. Existing app state, draft/test cases, notes, bookmarks, history and progress stay in place. The installer guards hashes, backs up project files separately and rolls back changed code if regression tests fail.

With your existing local operations token and trusted origin set in the same terminal:
```powershell
node scripts/judge-maintenance/maintenance.mjs status
```
Expected: mode maintenance-status, enabled false, budgets zero, normal judge status. The judge may still report disabled; no judge is activated.

Fully offline synthetic rehearsal:
```powershell
node --test scripts/judge-maintenance/maintenance.test.mjs
```
Node >=22.19 is required. The test creates disposable SQLite snapshots and simulated private R2 objects; no network, real student data, remote database, or C++ execution.

## Backup and recovery prerequisites — staging only first

This release verifies an operator-provided backup; it does **not** download backups or provision remote storage automatically. Independently schedule and monitor actual backups with your authorized cloud tooling. D1 export yields SQL, not a SQLite file. See https://developers.cloudflare.com/d1/best-practices/import-export-data/. Use an authorized full database export and reconstruct it on a **disposable** staging SQLite database (trusted SQL from your own export only). Never execute an untrusted SQL file or import into the live database. Export/copy while writes and maintenance are quiesced or use your vetted consistent snapshot procedure; stop on import errors, trigger/counter mismatches or missing objects. Do not make a SQLite copy of an active WAL database. Store source backups outside the repository and outside public paths, on independently protected encrypted backup storage. No encryption of the SQLite file itself is added by this verifier; encrypted volumes or equivalent access control and encryption are required. Backup snapshots contain sensitive account/workspace data. R2 objects are already encrypted but must remain private. Never retain secrets in the repository or pass them on command lines. Keep independent protected copies of the original archive encryption key.

Expected recovery input directory:
```
backup/
  database.sqlite
  objects/
    judge-source-v1/
      <opaque UUID>
```
Include every object referenced by the captured D1 snapshot. Preserve original keys exactly, with no file extension. Additional unreferenced objects are not needed for this integrity check and must not be deleted by this script. Copy actual backup to a separate isolated recovery host/volume; authenticate its provenance, retain the original(s), and rehearse on the copy. Snapshot must be closed, with no -wal/-shm/-journal sidecars. The backup manifest is an operator attestation, not a provider-signed export timestamp, a guarantee of completeness, or a replacement for independent backups. Verify the full database and object inventory against your trusted export process. No full production restore, cloud synchronization or key rotation is performed.

Configure DSAVERSE_JUDGE_URL for the exact verified environment; DSAVERSE_MAINTENANCE_STATE_DIR (one protected persistent path, 0700 on Linux / restrictive ACL on Windows); DSAVERSE_MAINTENANCE_BACKUP_DIR (protected read-only snapshot copy). Generate a unique 32-byte hex JUDGE_MAINTENANCE_SEAL_KEY, distinct from the archive encryption key and tokens. The verification operator also needs the original JUDGE_ARCHIVE_KEY (64 lowercase hex digits) in the environment only. The scheduled service needs the seal key and separate existing ops/archive tokens, but **not** the archive encryption key. Do not copy a .dev.vars file into the service or Git.

After creating your private state directory, initialize exactly once (no live changes):
```
node scripts/judge-maintenance/maintenance.mjs init --confirm-single-host
```
Use the actual UTC capture time, not the time of the verification. Example format only (replace with real timestamp):
```
node scripts/judge-maintenance/maintenance.mjs verify-backup 2026-12-24T06:00:00Z --confirm-independent-snapshot
```
Seal expires 24 hours after capture; a failed verification invalidates the prior seal. Do not re-label stale copies with a new timestamp. The original snapshot, referenced objects and key must remain protected and available. Re-verify a fresh independent backup regularly. A new hot source absent from a verified backup stops the entire candidate batch. Re-publishing the seal is not a substitute for checking object storage backups over time. The automatic endpoint is a privileged operator API: the server verifies identity and eligibility, but cannot independently attest your backup media.

## Enable a staged scheduled controller deliberately

Keep the Worker archive read binding/key configured if any receipts are archived. Set JUDGE_ARCHIVE_AUTOMATION=true in the staged Worker only after enabling the 54.6.9 archive configuration, backup rehearsal and reviewing it. It also requires JUDGE_ARCHIVE_RECLAIM=true. Keep both false/absent in normal local development. Optional repair is independently controlled by JUDGE_OPERATIONS_REPAIR=true; only expired categories are eligible.

On the single maintenance host, set JUDGE_MAINTENANCE_ENABLED=true, and choose deliberately small positive limits. Example pilot: ARCHIVE_DAILY=50, REPAIR_DAILY=0, BATCHES=1 (use full JUDGE_MAINTENANCE_ prefix), REVIEW_DAYS=14. Limits are 0–6000 archive reservations/day, 0–300 repair reservations/day **per category** (up to 900 rows/day across three categories), 1–12 archive batches/run (five per batch), minimum age 7–365 days. No real repair/archive happens if budgets remain zero. Budget persists UTC across clean runs; it is not enforced across manual requests, additional maintenance hosts, deleting state or changing the clock. Never start two hosts or remove the state to reclaim capacity. Restrict access to state and credentials. A full 6000 reserved archive attempts can write up to about 188 MiB of encrypted payload per day before storage/request overhead; actual bytes and provider bill vary. The count budget is not a monetary cost cap, and the hard receipt limits from 54.6.9 still apply. No receipt deletion or orphan cleanup. With the reference 10-minute timer and one batch/run, at most 720 attempts/day before delays; 12 batches/run can approach the daily cap subject to gates, queue health, API latency and runtime. No production throughput claim.

Start with a one-shot, only after verifying the independent backup:
```
node scripts/judge-maintenance/maintenance.mjs run --confirm-scheduled-maintenance
node scripts/judge-maintenance/maintenance.mjs inspect
```
No archive under queue delay/pressure or without a ready runner. Unhealthy configuration, missing index, lease anomaly, or stale status blocks mutations. Repair can clear only expired invalid jobs even if runners are offline, subject to opt-in, fresh verified backup and limits. Check alerts; restart a failed runner using the existing reviewed runner procedure, do not disable fencing or sandbox limits. No background uncontrolled process is spawned.

Linux templates (review independently, do not run as root): create a dedicated unprivileged dsaverse-maintenance account, put reviewed source at /opt/dsaverse, install Node >=22.19, set root-protected /etc/dsaverse/maintenance.env, and provision read-only backup mount and the private StateDirectory in the service. Adjust paths for your deployment. Copy the two unit templates into /etc/systemd/system only when you explicitly want the timer. Inspect unit security and run a single service before enabling via systemctl enable --now dsaverse-maintenance.timer; stop with systemctl disable --now dsaverse-maintenance.timer and, if necessary, stop the service. This timer does not run a backup job; if no current verified backup is available it fails closed. Acknowledgement is never automated.

## Failure and recovery runbook

1. Stop the timer and service. Disable automatic mutation flags on the API, but retain read access, including R2 binding and the original key. Do not restore over live D1 or delete any objects.
2. Get ops status, archive plan and verified backup evidence; use existing bounded archive verify and restore procedures from 54.6.9 in an isolated environment. Compare actual submissions, counters and original source. Check live leases with previous runner recovery workflow. For a lost reply, distinguish committed from failed operations; never blindly repeat.
3. Recover a disposable copy of D1 and referenced objects using the same original archive key; verify with this tool. Confirm learning data and login/session policy in staging. Old backups may have active leases and old sessions; never start a cloned runner or authenticatable public clone. Real production restoration requires a separate reviewed reconciliation of post-snapshot student writes, credential rotation/session invalidation and deployment verification.
4. A normal process releases its lock, but hard kill/power loss may leave maintenance.lock. After stopping the service and establishing no process is running, review state and remote outcome before removing the empty lock directory (not state.json). Inspect the pending reservation and hold. If verified safe, explicitly acknowledge using:
```
node scripts/judge-maintenance/maintenance.mjs acknowledge --confirm-reviewed-do-not-refund
```
The existing reservation remains charged (including across midnight until a subsequent clean reset). Rerun only after a fresh verified snapshot. Keep the state directory on durable local storage. POSIX state writes fsync file and directory; Windows directory durability is not guaranteed, so use Linux for a scheduled host.
5. Rollback 54.6.10 code requires stopping the scheduler and disabling the new API flag. Reverting to 54.6.8 or older after any 54.6.9 archival is not safe; retain archive read functionality. No automatic live database restore, purge or orphan deletion.

Live Cloudflare export/recovery, remotely deployed endpoints, real backup custody and gVisor throughput are not verified by this milestone. Verify those in staging before any classroom launch.
