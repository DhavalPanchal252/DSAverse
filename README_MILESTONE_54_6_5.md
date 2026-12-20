# DSAverse — 54.6.5: Live Secure Judge Integration & Verification

Prerequisite: installed 54.7.1 (we are returning to the judge track). No deployment, new migration, dependency change, API/schema change, or browser/cloud storage reset. The frontend, editor, compiler and submission UI are untouched.

## Changes

- The runner now checks the actual Docker daemon for Linux, standard runsc registration and memory, swap, CPU quota and PID support. Every created sandbox is inspected before start: pinned image, label, runtime, isolated cgroup namespace, user, entrypoint, network, filesystem, privileges/capabilities, resource limits, mounts, logging and restart policy. A mismatch fails closed, attempts cleanup, and prevents further jobs. Runtime name and requested flags alone do not prove isolation.
- A real verification command tests fixed trusted probe programs in gVisor: actual compile/run, non-root UID/GID, capability/privilege reporting, root write denial, missing Docker socket, no external network route (no packets sent), and writable sandbox tmpfs.
- It generates temporary private Array sum and Binary search suites outside the repo, runs the actual judge runner over loopback against the local dry-run Worker bundle and an ephemeral SQLite D1-compatible fixture, and verifies real accepted/WA/CE/RE/time/output/memory verdicts, cancellation and recovery, replay, account isolation, redacted private receipts, learning API availability and cleanup. Synthetic users and random fixture credentials only. The app judge and real D1 are never enabled or touched. Temporary test data is removed.
- An optional **explicit simulation** tests the same HTTP/API/SQLite path with a mock executor. It is not evidence of sandbox execution. The fixture does not reproduce all Cloudflare D1 runtime behavior.

## Windows install

Stop dev servers. Extract ZIP and copy its scripts/judge-live directory into D:\DSAverse\scripts. In PowerShell, run from the repo root:

    cd D:\DSAverse
    node scripts/judge-live/install.mjs --check
    node scripts/judge-live/install.mjs
    pnpm.cmd build
    pnpm.cmd lint
    pnpm.cmd dev

The installer checks exact hashes, refuses altered local files, backs up changes, runs the regression suite, and rolls back its own files if a test fails. Do not overwrite existing files manually.

Optional non-Docker simulation (Node 22.19+ with builtin SQLite; existing API dependencies):
    
    $bundle = Join-Path $env:TEMP "dsaverse-judge-live-worker"
    pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --outdir "$bundle"
    node scripts/judge-live/simulation-smoke.mjs "$bundle\index.js"

This only builds a dry-run bundle, not a deployment. SIMULATION PASSED does not prove real execution.

## Required live check on a dedicated Linux VM

Do not execute arbitrary learner code on Windows/Docker Desktop, your personal laptop, a shared server, or ordinary Docker/runc. Provision a patched, dedicated disposable Linux VM, separate from production and unrelated workloads, without sensitive files, cloud instance credentials, real student data or database credentials. Docker socket access is powerful: restrict to trusted operators and the runner. Keep secrets out of Git and protect outbound access. Follow official setup:

- https://gvisor.dev/docs/user_guide/quick_start/docker/
- https://docs.docker.com/engine/containers/resource_constraints/
- https://docs.docker.com/reference/cli/docker/system/info/

Verify official gVisor installation/provenance and the standard runsc runtime registration. Custom runtime arguments or aliases require a separate review. Inspect:

    runsc --version
    docker info --format '{{json .Runtimes}}'

Copy a clean updated checkout without .env, .dev.vars, actual private suites, D1 files, or learner credentials to the isolated VM. Also copy the trusted local Worker dry-run index.js produced by the Windows command (or build locally). Requires Node 22.19+. Review the trusted Debian base, immutable digest and apps/judge/image. Set BASE_IMAGE to that reviewed base including real @sha256 digest. Never guess a digest or use a mutable tag.

    docker build --build-arg BASE_IMAGE="$BASE_IMAGE" -t dsaverse-judge:live-check apps/judge/image
    export JUDGE_IMAGE_ID="$(docker image inspect --format '{{.Id}}' dsaverse-judge:live-check)"
    # Set WORKER_BUNDLE to the absolute trusted dry-run index.js path.
    node scripts/judge-live/live-verify.mjs --ack-isolated-linux-host "$WORKER_BUNDLE"

The verifier requires /usr/bin/docker, a local Unix socket and pinned local image. It refuses old labeled containers and never pulls an image while judging. It ignores existing real API URLs, runner tokens, suite directories and D1 credentials. It does not change app environment variables.

Expect LIVE VERIFICATION PASSED only after all real checks and cleanup. It can take several minutes. If any check fails (including unsupported gVisor capability reporting, memory classification, missing resource enforcement, network/mount probe or cleanup), keep the judge disabled. Diagnose and rerun with the exact intended image/host, never weaken the policy, substitute a mock, or fabricate a pass. Memory-limit must match real engine-reported OOM classification; ENOMEM/runtime-error/timeout are not silently relabeled. Ctrl+C requests graceful stop; an active bounded job may finish before cleanup. If interrupted, inspect the dedicated host before restart. A pass demonstrates selected behavior on that host/image only, not comprehensive security certification.

## Connect the verified runner to a controlled preview

Only after the live checks pass, follow README_MILESTONE_54_6_2.md to generate and validate the operator's own private release (36 enrolled lessons; remaining 473 are still local browser practice), pin its registry key and configure the same strong random runner credential through protected Worker and runner environments. HTTPS remote origin; local HTTP loopback only. Never put runner secrets or private test cases into Git, browser code, URLs or screenshots. Use a unique runner ID and one runner process per dedicated VM. Start node apps/judge/runner.mjs with the existing private-preview configuration. Do not expose to public learners yet. Use authorized test accounts to confirm Arena readiness, accepted/wrong submissions, separate history, drafts, custom cases, Run code/Run samples and roadmap state. If errors occur, disable JUDGE_ENABLED, stop runner gracefully and preserve records.

This ZIP never enables judging automatically. Production security review, watchdog/monitoring, private suite expansion, real D1 deployment tests and concurrency/load testing remain required.
