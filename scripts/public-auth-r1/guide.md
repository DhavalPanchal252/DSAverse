# Milestone 54.8.1 R1 — OAuth Worker compatibility fix

This is an incremental source update for installed Milestone 54.8.1, originally deployed as release 95a83970e324ed99e40fa4db60e656da961c3314. Neither the OAuth callback URL nor the provider registrations need to change.

## Cause and fix

The deployed Worker compatibility date is 2026-12-13. At that date, workerd rejects Fetch's redirect mode "error" unless the corresponding compatibility flag is enabled. The previous implementation used that mode for GitHub/Google token exchange, GitHub profile retrieval and Google signing-key retrieval. The exception was caught by the generic sign-in failure path before the provider request could complete. A regression test using actual workerd and Miniflare D1 now covers full callbacks, not just the outbound OAuth start redirect.

Use manual redirect handling for all four endpoint requests. The JSON parser rejects redirected or non-successful responses. Redirects carrying OAuth credentials are not followed. PKCE, state, nonce, Google signing-key and token verification, canonical identity mapping, session security and enrollment limits remain intact. The Worker compatibility date is unchanged.

No schema changes, no secret rotation, no new fees or cloud resources, no changes to the local development configuration, saved learning state, code, or Arena.

## Install

Stop local dev servers. Run at the project root, one command at a time, stopping on any error. The installer validates the previous milestone's files, makes backups outside the project, installs four files, runs the regression suite, and rolls back source changes if a test fails. It never deploys or writes real data.

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Public_Authentication_Compatibility_Fix_Milestone_54_8_1_R1.zip" -DestinationPath . -Force
node scripts/public-auth-r1/install.mjs --check
node scripts/public-auth-r1/install.mjs
pnpm.cmd build
pnpm.cmd lint
git status --short
```

Review and commit only the intended files. Never add credentials or database state; keep prior uncommitted edits intact.

```powershell
git add -- apps/api/src/public-auth.ts apps/api/src/google-identity.ts scripts/public-auth/public-auth.test.mjs scripts/public-auth/worker-callback.test.mjs scripts/public-auth-r1
git diff --cached --stat
git commit -m "Fix OAuth redirect compatibility in Cloudflare Workers"
git status --short
```

The release planner requires a clean worktree. If unrelated edits remain, review them rather than resetting them. A previous successful migration 0009 needs no rerun.

## Redeploy the existing free Worker

Use the existing plan from 54.8.1, keeping signup paused, provider IDs and the existing D1 binding unchanged. The plan does not contain secrets.

```powershell
$plan = "$HOME\dsaverse-public-plan.json"
Copy-Item -LiteralPath $plan -Destination "$HOME\dsaverse-public-before-r1-plan.json"
$p = Get-Content -Raw -LiteralPath $plan | ConvertFrom-Json
$p.releaseCommit = (git rev-parse HEAD).Trim()
$p.signupOpen = $false
$p | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $plan -Encoding ascii
node scripts/public-auth/plan.mjs validate "$plan"
node scripts/public-auth/plan.mjs render "$plan" --confirm-render-only
$cfg = (node scripts/public-auth/plan.mjs path "$plan").Trim()
pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --config "$cfg"
```

Confirm the dry-run has the same dsaverse-free Worker, dsaverse-free D1 database, same origin, APP_ENVIRONMENT free-public, FREE_PUBLIC_SIGNUPS false, and JUDGE_ENABLED false. On success:

```powershell
pnpm.cmd --dir apps/api exec wrangler deploy --config "$cfg"
node scripts/public-auth/smoke.mjs "$plan" --confirm-public-read-only
```

Existing Worker secrets stay in place; do not upload or regenerate them. No new migration, database, OAuth app, or billing configuration is required.

## Real browser verification

1. Open https://dsaverse-free.dsaverse-dau.workers.dev/account in a new Incognito window.
2. Continue with GitHub, choose the GitHub account already present in D1, and authorize the same DSAverse OAuth app if requested. It should return to /account, show the signed-in profile and existing progress.
3. From that signed-in account, Connect Google within 10 minutes. Sign out, then Continue with Google. Confirm the same workspace, notes, checkboxes, bookmarks and Arena drafts.
4. With closed enrollment, a previously unknown GitHub or Google identity should be refused enrollment, not be given another user's data. In case of failure report the final path/query only (do not share an OAuth callback URL with a code, cookies, or credentials).
5. Keep public signups closed until the real provider checks pass. For rollout see original public-auth guide. Private server judging remains disabled.

The local runtime tests use synthetic providers and a fresh local D1 database. They do not validate live provider credentials, consent settings, or deployment state. Do not claim live login success until it is manually confirmed.

Cloudflare compatibility flag reference: https://developers.cloudflare.com/workers/configuration/compatibility-flags/

## Verification report

Tested against the exact source file hashes from the 54.8.1 installation payload, with the preceding 54.6.12 source prerequisites verified against GitHub. Node 24.24.0, actual workerd/Miniflare D1 under compatibility date 2026-12-13:
- Original source reproduced /account?auth=failed before contacting the provider; workerd identified the unsupported redirect mode.
- 420/420 full regression tests passed through the installer (no failures).
- Full GitHub and Google callbacks, Google linking, isolated account state, closed enrollment, and redirect denial passed with synthetic providers both from source and Wrangler's actual dry-run bundle.
- Frontend production build and release performance audit passed (155245 bytes gzip JS, 22957 bytes gzip CSS initial).
- Lint completed with no errors and the existing Workspace.tsx Fast Refresh warning. Existing large deferred Vite chunks remain.
- Wrangler dry-run passed; no deployment occurred in the test environment.
