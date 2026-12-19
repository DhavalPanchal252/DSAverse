# Milestone 54.6.1 — Secure Judge Infrastructure & Submission API

## Scope and release safety

This is a **development-only pilot** of a separate, server-authoritative submission system. The existing browser compiler, Arena editing/running/results/history, local and cloud drafts, cases, roadmap state, accounts, review scheduling, backups, navigation, themes and sidebar are untouched. No automatic completion, existing history rewrite, frontend Submit button, or new frontend dependency is introduced. Existing browser runs are not judge submissions. The pilot uses seven reproducible Array sum cases; they ship in this ZIP, so they are not secret or suitable for official scoring. Every verdict is labeled `verification: pilot`. All other problems remain available through their existing Arena workflow; unenrolled submissions are rejected. A private production suite registry and Arena Submit UI are later milestones.

The new control plane is deliberately disabled unless configured. This update does not stand up a public execution service, deploy a Worker or make remote database changes. Do not expose the pilot as a public judge on a shared development machine. A hardened execution host, real isolation tests, reviewed private suites, operator monitoring and a security review are mandatory launch gates. The source and verdict are separate account-owned records; the previous cloud/device backup formats are unchanged and do not include this new submission ledger yet.

## Install (Windows PowerShell)

1. Close dev servers. Back up your existing project, local database and browser/cloud workspace if practical.
2. Extract the update into a temporary folder. Copy the ZIP's `scripts/judge-infrastructure` folder into `D:\DSAverse\scripts`. Do not manually overwrite the application files.
3. From the project root, run one command at a time:

```powershell
cd D:\DSAverse
node scripts/judge-infrastructure/install.mjs --check
node scripts/judge-infrastructure/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Confirm the local migration only if your intended database binding is `DB` and the new migration is `0003_judge_submissions.sql`. The installer checks the exact 54.5 prerequisite, preserves local customizations by refusing unexpected files, creates a sibling backup/rollback manifest, runs regression tests and rolls back changed code if tests fail. No database changes are made by the installer. Applying migration 0003 creates only new tables/indexes. A repeat migration is a no-op. Existing `.dev.vars`, Wrangler config, Git files, browser storage, frontend, package manifests and lockfile are not modified. The installer contains no secrets and does not run Docker.

If you retain your local origin/port, your Arena and all prior navigation state remain available. Without a runner and opt-in secrets, normal local development works as before. The API pilot reports unavailable. Back up before any remote deployment or migration.

## API contract

All responses are JSON with `Cache-Control: no-store`. Learner calls use the existing GitHub-authenticated session cookie and matching `X-DSAverse-User` header. Mutations require the configured same-origin request. Source is an immutable snapshot of a submitted draft, not an edit to the draft itself. Never put runner credentials into Vite variables, browser JavaScript, a URL or version control.

| Method | Endpoint | Meaning |
|---|---|---|
| GET | /api/judge/problems | Opt-in/readiness, pilot enrollment and limits |
| POST | /api/judge/submissions | Queue immutable C++20 source |
| GET | /api/judge/submissions | Latest 20 own submissions; optional opaque `before` cursor |
| GET | /api/judge/submissions/{id} | Own verdict and original source |
| POST | /api/judge/submissions/{id}/cancel | Cancel active job; safe to repeat for cancelled job |
| POST | /api/judge/runner/heartbeat | Authenticated runner declares exact registered suite |
| POST | /api/judge/runner/claim | Atomically acquire one job/lease per runner |
| POST | /api/judge/runner/finish | Atomically complete active lease with bounded verdict |

Create payload has exactly these fields:

```json
{
  "requestId": "e32809d2-c1e1-45ab-aad5-6a34a13816fd",
  "problemId": "array-sum",
  "language": "cpp20",
  "source": "#include <iostream>\nint main(){int n,x;long long s=0;std::cin>>n;while(n--){std::cin>>x;s+=x;}std::cout<<s;}"
}
```

A fresh request returns 201; exact replay returns 200 with its original ID and current status, including when the runner becomes unavailable. Reusing an ID with different source, problem or language returns 409. Unknown/unenrolled problems return 422. Unavailable runner/disabled returns 503. Invalid fields or oversize body return 400. Quota exhaustion returns 429. Access to someone else's ID returns 404. History never returns another account's submission or raw lease credentials. List excludes source (own detail includes it). No hidden inputs, expected outputs, raw program outputs or compile diagnostics are delivered through the submission API; existing Arena Run retains its normal output and diagnostics.

States: `queued` → `running` → `accepted`, `wrong-answer`, `compile-error`, `runtime-error`, `time-limit`, `memory-limit`, `output-limit`, `judge-error`, or `cancelled`. Accepted requires all registered cases to pass. Runner verifies each result against the pinned suite. The service trusts only authenticated runner receipts, not browser verdicts. A lease is required, tied to that runner and job, expires after five minutes, and cannot finish twice with conflicting results. Lost job claims can be reclaimed after expiration, at most three attempts. Expired queues (one hour) and exhausted leases resolve to judge-error. Expiration is swept lazily during judge API activity. Cancellation prevents any subsequent verdict, but the bounded current sandbox may finish running before cleanup. Heartbeat readiness expires after 60 seconds; it is an availability hint, not a live isolation guarantee.

Limits: C++20 only, 32 KiB UTF-8 source, 3 active jobs per account, 200 global active, 10 submissions per minute and 100 per day per account, 1,000 global/day, 500 history records per account, 10,000 global. Retained history is never silently pruned. At a hard history cap, an operator must establish an approved export/retention policy before increasing or rotating history. Submission sources are stored separately in D1 as account-private app data (not end-to-end encrypted); protect database backups and access. This ledger does not overwrite the old browser run history.

## Dedicated Linux pilot runner (operator only)

The judge uses a separate single-slot Node process and one fresh sandbox for compilation plus a fresh sandbox for each case. Do not use ordinary Docker/runc as a substitute, execute submitted programs on the host, mount the host filesystem, or grant a sandbox access to the Docker socket. Use a dedicated, patched, disposable Linux VM/host with supported Docker Engine, gVisor `runsc` and cgroup/resource enforcement; no unrelated workloads, cloud instance credentials, sensitive files or production database credentials. Docker socket access is privileged: restrict it to the trusted runner and operators; isolate the runner machine and restrict outbound network access to the necessary control-plane origin. No public Docker socket. The runner does not receive D1 credentials.

Reference setup and verification:
- gVisor Docker quickstart: https://gvisor.dev/docs/user_guide/quick_start/docker/
- Docker resource controls: https://docs.docker.com/engine/containers/resource_constraints/

Configure and verify the named `runsc` runtime per gVisor documentation. Verify the host really enforces CPU, memory, swap and PID constraints; the flags alone are not an isolation proof. Build from a reviewed, digest-pinned trusted Debian base and review/pin the resulting local image. Package installs occur at image build time; rebuilding may resolve different package versions. Build and run on the dedicated Linux machine, not on your development laptop or inside the Worker.

```bash
# Replace BASE_IMAGE with your reviewed debian image including its real @sha256:digest.
# Do not use an unreviewed image or publish this image as a public execution service.
docker build --build-arg BASE_IMAGE="$BASE_IMAGE" -t dsaverse-judge:pilot-v1 apps/judge/image
export JUDGE_IMAGE_ID="$(docker image inspect --format '{{.Id}}' dsaverse-judge:pilot-v1)"
```

The runner requires an immutable SHA-256 local image ID; it never pulls or falls back to host execution. Its fixed command uses runsc, no network, read-only root, UID/GID 65532, all capabilities dropped, no-new-privileges, bounded tmpfs, memory/CPU/PID/file limits, no container logging, bounded stdout/stderr and wall time. It uses the Docker CLI without shell interpolation; user source, compiled binary and test input are streamed via stdin. Expected output stays in the trusted runner. Compilation uses 512 MiB and 30 seconds; each run uses 128 MiB and a 4-second wall budget including startup. CPU quota is one CPU; the elapsed value is not exact CPU time. Engine-reported OOM is classified as memory-limit; other termination can be runtime/infra error. Cleanup is attempted on all outcomes; unconfirmed cleanup stops new jobs. A startup check refuses leftover labeled judge containers. A hard process/host crash may leave a sandbox until the operator cleans it up. Use host-level watchdog, disk/network monitoring and alerts before real operation.

Set a randomly generated secret (32 random bytes, base64url; never commit it), e.g. using Node on a trusted host:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Store it through the local Worker secret mechanism (existing `apps/api/.dev.vars` for development), without replacing other variables:

```dotenv
JUDGE_ENABLED=true
JUDGE_RUNNER_TOKEN=<real random token, never commit>
```

Keep API disabled until the host is ready. Restart API after changes. For an actual deployed environment, provision secrets through the existing secure deployment system, not a plaintext committed variable. Use the same secret in the runner's protected environment, not a command line argument. Prefer HTTPS. Plain HTTP is allowed only on loopback; for a local Linux integration test use the Worker on that same test machine.

```bash
export DSAVERSE_JUDGE_URL=https://your-controlled-api-origin
export JUDGE_RUNNER_ID=pilot-linux-01
export JUDGE_PILOT_ACK=development-only
# Set JUDGE_RUNNER_TOKEN securely in the runner environment; do not put it in shell history.
node apps/judge/runner.mjs
```

This script requires Node 22.19+ and passes an actual compile-and-run smoke preflight in runsc before sending readiness. The runner stops or refuses to claim when preflight/isolation control fails; heartbeat failures and leases recover safely. Use one runner per dedicated host, unique runner ID and no other processes creating the labeled containers. The approved fixture directory defaults to `apps/judge/fixtures`. For future private suites, use server-only storage outside the public repository, e.g. a mounted operator-only directory via `JUDGE_SUITE_DIR`; changing a suite requires synchronously registering its release metadata on the API. CRLF is canonicalized to LF for digest verification. The bundled pilot validator only accepts the known Array sum shape and version; arbitrary new problems require reviewed registry/validator changes. Do not simply copy hidden tests into the public repo. The pilot fixture is excluded from Worker and web bundles.

## Verify before launch

- Run `node --test scripts/judge-infrastructure/*.test.mjs` (or installer full regression).
- Run Worker dry-run separately and optional real Worker/D1 test (fresh in-memory database, no remote writes):
  ```powershell
  pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --outdir "$env:TEMP\dsaverse-judge-worker"
  node scripts/judge-infrastructure/worker-smoke.mjs "$env:TEMP\dsaverse-judge-worker\index.js"
  ```
- Sign in to the platform as before; confirm drafts, custom tests, completion, notes, bookmarks, review and navigation state. Keep existing Run code / Run samples behavior.
- Once the pilot runner is started and healthy on the isolated test host, use an authenticated same-origin request to POST the Array sum payload (above), then GET its submission until terminal. Use the user ID from the existing session endpoint; do not paste runner tokens or session cookies into browser code. Try a correct solution, wrong answer, compile failure, runtime failure, cancellation, stale lease, excessive output, time and memory limits using locally owned test accounts. Verify another account cannot access the submission. Run resource/isolation/cleanup tests against the actual configured gVisor host, including network denial, no host data access, process limits, interruption and restart. Do not activate for arbitrary public users until these pass.
- For emergency disablement: remove/disable `JUDGE_ENABLED`, rotate the runner secret if needed, stop runners gracefully, and preserve the ledger. Inspect/clean leftover labeled pilot containers only on the dedicated host. Do not delete historical application data.

The next planned steps are a private test-suite and checker pipeline for real curriculum submissions, and then a polished Arena submission/history UI integrated with existing state and genuine judge acceptance. A pilot accepted result is not official completion.
