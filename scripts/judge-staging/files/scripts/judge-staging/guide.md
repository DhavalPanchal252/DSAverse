# 54.6.11 — Production staging and launch readiness

This milestone is a **staging preparation**, not a production launch. It adds no database migration, changes no local configuration or frontend state stores, performs no deployment, creates no cloud resources, and does not enable judging or automatic maintenance. Existing local features, routes, drafts, progress, sessions and submission data stay in place. The installer guards the 54.6.10 R1 baseline; it backs up modified source files and runs regression tests before accepting the update. Keep your own DB/export backup independent of the source-file backup.

## 1. Local checks (Windows PowerShell)

Close the dev server before installing. From the existing repository:

```powershell
node scripts/judge-staging/install.mjs --check
node scripts/judge-staging/install.mjs
pnpm.cmd build
pnpm.cmd lint
node scripts/judge-staging/asset-smoke.mjs
pnpm.cmd dev
```

Node >=22.19 (22 LTS or 24 LTS). Keep your existing local `apps/api/.dev.vars` untouched. No D1 migration is needed for this milestone; staging needs **all** existing migrations. Test roadmap back navigation, sidebar, Arena drafts/custom tests, browser Run samples, submissions tab, progress and account sync as before. Judge disabled locally is expected when not configured. Commit only reviewed source/scripts (and follow your existing policy on installer payloads); never commit .dev.vars, private test files or generated staging assets/configs. Use a fresh reviewed web build from that exact clean commit.

## 2. Plan the isolated staging environment (no provisioning by this update)

Before doing anything remotely, decide on the actual staging origin (HTTPS workers.dev subdomain or a custom domain) and dedicated Cloudflare Worker, D1 database, a separate GitHub OAuth application, and optionally a separate R2 archive bucket. Confirm their ownership, account, and identifiers in the provider console. Reserve the production names and origin; do not clone production data into staging. Use fictitious learners and dedicated authorized test accounts. A valid plan checks identifiers, not provider ownership. The public SPA itself is not an access-controlled website; staging **account/API access** is restricted to approved GitHub IDs. Keep private test data out of the public catalog and the asset tree. Price and quotas depend on the actual provider plan; review billing/limits before creating resources.

Copy `deployment-plan.example.json` to a new external directory, e.g.:

```powershell
$plan = Join-Path $HOME "dsaverse-staging-plan.json"
Copy-Item scripts/judge-staging/deployment-plan.example.json $plan
git rev-parse HEAD
```

Fill the exact clean reviewed commit, unique staging resource identifiers, actual production identifiers if known (null only for unprovisioned ID/client/bucket), the immutable local engine image ID, and the validated private registry key/count. Placeholder values deliberately fail validation. Never put secrets in this plan. Use one unique staging-only runner, operations and archive token each (cryptographically random, at least 32 bytes, base64url without padding). The allowlist secret is comma-separated **numeric GitHub user IDs**, not usernames (1–100 unique IDs). Use distinct OAuth client secret and callback `<exact staging origin>/api/auth/github/callback`. Do not use production cookies or credentials. The stage is a private-preview judge, not a certified production judge.

## 3. Dedicated Linux judge VM

Manual infrastructure setup is required and is not invoked by the ZIP. Use an isolated non-root service account, supported and patched Linux, Docker Engine and gVisor runsc registered as Docker runtime, Node LTS, outbound HTTPS, and no public Docker socket/runner inbound ports. Docker group membership is root-equivalent access to this dedicated VM, not a sufficient boundary by itself. Never colocate with production databases, privileged workloads or personal files. Review provider firewall, OS updates, Docker/gVisor documentation, monitoring, quotas and backups. Do not run arbitrary student code on your Windows machine or outside the reviewed sandbox.

Clone/check out the same Git commit on that VM and confirm it is clean. Verify the exact Docker base image digest from a trusted registry; the existing Dockerfile requires a digest. Build the image with that reviewed digest and inspect the immutable resulting image ID:

```bash
# Substitute a reviewed, real digest; do not copy the placeholder literally.
docker build --build-arg BASE_IMAGE=debian@sha256:REVIEWED_DIGEST --tag dsaverse-judge:staging apps/judge/image
docker image inspect --format '{{.Id}}' dsaverse-judge:staging
```

Do not tag-switch the runner or substitute a generic runtime if the isolation probe fails. The image ID pins the local built image; this does not claim bit-reproducible apt package installation. Retain the reviewed image and private release securely. Create the private suite in a **new absolute directory outside the repo/web build**, readable only by the runner service account:

```bash
node apps/judge/private-release-cli.mjs generate /srv/dsaverse/staging-private-release
node apps/judge/private-release-cli.mjs validate /srv/dsaverse/staging-private-release
```

Record the reported registry pin and reviewed count (all supported private IDs currently 106). Put them in the plan. Check the stage's secret-free plan using `node scripts/judge-staging/plan.mjs validate /etc/dsaverse/staging-plan.json`. Install the reviewed plan and the `staging-runner.env.example` as a filled, root-protected external environment file; keep runner secrets separate from operator, GitHub, and Cloudflare secrets. Review service paths and permissions, service user/group, Docker group and Node executable. Ensure the service user can read checkout and private release. If Git reports unsafe ownership, arrange trusted ownership or explicitly approve only that exact trusted checkout, never a wildcard.

Run `node scripts/judge-staging/host.mjs verify /etc/dsaverse/staging-plan.json --ack-isolated-staging-linux-host` **as the service account with the same environment**. It checks clean commit, suite and immutable image, then invokes the real gVisor synthetic probe. On the VM also prepare a reviewed local Worker bundle with the existing Wrangler dry-run bundle mechanism (not a remote deploy). Execute `node scripts/judge-staging/host.mjs rehearse /etc/dsaverse/staging-plan.json --ack-isolated-staging-linux-host /absolute/path/to/bundle/index.js`. This invokes the prior simulated-data but **real sandbox** live-verify suite with a sanitized child environment; it does not send runner credentials to staging. Do not proceed on any failure. See README_MILESTONE_54_6_4.md and previous live verification instructions. Neither check is silently run by install.

## 4. Render staging configuration and assets — local only

With the final reviewed clean commit, install locked dependencies, run build, then:

```powershell
node scripts/judge-staging/plan.mjs validate "$plan"
pnpm.cmd build
node scripts/judge-staging/asset-smoke.mjs
node scripts/judge-staging/plan.mjs render-staging "$plan" closed --confirm-render-only
node scripts/judge-staging/plan.mjs render-staging "$plan" drain --confirm-render-only
node scripts/judge-staging/plan.mjs render-staging "$plan" test --confirm-render-only
```

The renderer never calls a provider API. It checks the exact clean HEAD and generates three configs in ignored `apps/api/.wrangler/`. It copies only known public build files into a separate release-pinned static tree; it does not change dist. Cloudflare has a 25 MiB static asset size limit. The two oversized compiler assets are split into 4 MiB chunks, served through their original URLs with bounded SHA-256 checked streaming. A missing or changed chunk fails closed. Original browser compiler/lesson behavior and local Vite hosting stay unchanged. Verify actual service limits, latency, request cost and browser compile on staging, since the binary paths now use a Worker. A hash-valid static tree is not proof of live Cloudflare compatibility. Generated files are exclusive-create; if a reviewed plan changes, preserve old artifacts and render from a fresh clean release checkout. Do not edit the generated JSON by hand.

| Phase | Judge | New submissions | Existing queue |
|---|---|---|---|
| closed | Disabled | Blocked | Must already be drained |
| drain | Enabled | Paused; existing receipts remain replayable | Keep processing |
| test | Enabled | Approved test accounts only | Keep processing |

Production deployment generation is intentionally not supported here. The local default Wrangler file is unchanged.

## 5. Actual staging deployment (manual approval and provider setup only)

Only after reviewing the stage origin, Worker name, D1 UUID, OAuth app, phase, and asset directory against the console, provision *staging-only* resources and apply migrations to the new staging database. No production DB or production Worker. The following commands are examples to run **yourself after verification**, not part of normal local install:

```powershell
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --remote --config .wrangler/dsaverse-staging-closed.json
pnpm.cmd --dir apps/api exec wrangler deploy --config .wrangler/dsaverse-staging-closed.json
```

If the Worker must exist before setting secrets, the initial closed deployment denies API access until configuration is valid. Use the actual staging config path for each interactive `wrangler secret put NAME --config .wrangler/dsaverse-staging-closed.json` within apps/api (or the same pnpm prefix above). Required secrets: GITHUB_CLIENT_SECRET, STAGING_ALLOWED_GITHUB_IDS, JUDGE_RUNNER_TOKEN, JUDGE_OPERATIONS_TOKEN, JUDGE_ARCHIVE_TOKEN. Never echo their values, paste them into chat or share them with students. Check that every generated phase targets the same staging resource names and retains bindings/secrets. Review the official Cloudflare deployment/secret/migration docs; do not use bare `wrangler deploy` or the default local config for remote actions. Do not configure production archive encryption or automation; all archive mutation and repair flags remain false. No live archive deletion/restore is part of this milestone.

## 6. Stage smoke, actual browser and live judge acceptance

Set `DSAVERSE_JUDGE_URL` to the exact staging HTTPS origin and load staging-only `JUDGE_OPERATIONS_TOKEN` and `JUDGE_ARCHIVE_TOKEN` into the operator shell securely. The smoke sends no requests until config validation; checks public identity before sending operator tokens, does not follow OAuth redirects, prints no credentials or response body. It can run from Windows:

```powershell
node scripts/judge-staging/smoke.mjs "$plan" closed --confirm-staging-read-only
```

After closed checks, manually verify 2 approved accounts can authenticate and one unapproved test account cannot sign in. An approved user's progress, bookmarks, notes, drafts, test cases and runs must not appear for a second account. Test refresh, back/forward, deep links, theme/sidebar and cloud sync. Test actual WASM C++ Run samples and custom inputs in clean browser cache; compare with local. Confirm stage does not expose private test cases, source archives, runner tokens or learner-specific data.

Only after real sandbox verification and closed acceptance, deploy the generated **drain** phase using the exact staging config. Install/review the systemd service and environment on the dedicated host, then manually start the runner. The starter refuses an unexpected release or unpaused phase. Run the read-only smoke in drain phase (must see >=1 ready pinned runner). After reviewing, deploy the exact generated **test** config and smoke again. Submit only approved synthetic solutions; confirm accepted, wrong answer, compilation error, runtime error, time, memory and output limits, cancellation/recovery; compare submission history and progress semantics. Retry/replay must not create duplicate submissions. No actual student traffic. Observe status, queue age, latency, error rate, resource usage and retention headroom during controlled load rehearsal. The pilot profile is deliberately retained; don't promise 300/500 live capacity from simulations. Establish actual CPU/RAM, DB/Worker usage, concurrency and cost under staged load before planning expansion.

## 7. Stop/rollback, and go/no-go

Pause **new admissions first** by deploying the exact reviewed drain config (do not disable judging while jobs remain; that stops runner APIs). Observe queue/running/held-cancelled counts via smoke or status. Allow work to finish; require two zero observations after propagation, and verify no runner has outstanding work. When drained, stop runner service cleanly and then deploy closed config. Investigate failed/expired jobs using read-only operations; no automatic repair, delete, restore or production promotion. Restarting a runner from test phase requires return to drain before starting it. For release changes, drain/stop first and use a reviewed new plan/image/suite; rollback only to a compatible prior reviewed **staging** release, never restore or copy a DB over current records. Preserve backups and audit notes. If a rollout fails, keep admissions paused until the cause is resolved.

Before approving actual classroom launch require:
- Separate reviewed cloud resources, secrets and verified staging/production boundaries.
- Real isolated sandbox checks and full live staging verdict rehearsal.
- Live browser compiler and authentication checks; no state regressions.
- Controlled load evidence, measured capacity and budget, alerting, retention and recovery on the chosen host; no unresolved critical failure.
- Reviewed recovery drill, rollback owner and decision, and a separately approved production deployment plan.

Local tests, synthetic runner outcomes and bundle checks are good regression evidence, but **not live VM isolation, real Cloudflare staging deployment, or production load certification**.

References: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/static-assets/ ; https://developers.cloudflare.com/d1/reference/migrations/ ; https://docs.docker.com/engine/install/linux-postinstall/ ; https://gvisor.dev/docs/user_guide/install/
