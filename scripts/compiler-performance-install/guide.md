# Milestone 54.8.3 — Arena compiler performance optimization

Prerequisite: the OAuth-compatible public-auth release based on commit `073f03253506d07ae1e054c1a9385bde19f986fa` (54.8.1-R1). The source-only installer checks the exact relevant prerequisite file hashes, accepts CRLF, rejects unexpected changes, backs up replaced project files outside the repository, and runs the regression suite. It performs no cloud changes. No additional migrations, packages, secrets, or new services are needed.

## What changed

- A single tab-local compiler worker initializes while the Arena is open, on eligible visible devices, and retains initialized WebAssembly modules and the verified sysroot briefly. Prewarming is skipped for reported low-memory devices (less than 4 GB), data-saving, and slow mobile connections; it does not run on the roadmap or landing page.
- Edited code compiles with fresh compiler/linker instances, fresh filesystems, and independent argument arrays using the existing C++20 compiler and flags.
- The latest exact source/workspace/account compiled module can be reused in memory. Changing any of those keys requires a fresh compile. Changing stdin or switching from one sample to another never reuses an old result: every input runs again in a new isolated WASI instance.
- All execution happens in a disposable worker, preserving the five-second per-case watchdog and existing 180-second compile deadline, source/input/output limits, grading comparison, and cancellation. The compilation worker is discarded if compilation is interrupted or fails unexpectedly. Normal syntax errors leave the toolchain reusable.
- Idle compiler and program cache are released after 90 seconds; pagehide/reload releases them. Navigation within the SPA does not terminate an active run. No new permanent student-data storage, source upload, account changes, or server judge. Existing draft, selected cases, test history, results, sidebar and page states use their existing keys.
- The free asset planner still verifies the locked browsercc package, content hashes and sizes of split assets and uses static hosting rather than Worker execution for compiler assets.

The first toolchain download is still large (roughly 94 MB across Clang, linker and sysroot, before transport compression). A slow device or connection can still take time. Prewarming shifts some of that cost earlier; repeat runs with identical source benefit most. This is a browser-local public practice compiler, not a secure server judge or hidden-test grading solution. Performance is machine-dependent, the cache is not persistent across page reloads or tabs, and background prewarming trades some CPU/network usage for reduced interactive waiting.

## 1. Install and test locally

Stop the running dev server; in PowerShell:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Arena_Compiler_Performance_Milestone_54_8_3.zip" -DestinationPath . -Force
node scripts/compiler-performance-install/install.mjs --check
node scripts/compiler-performance-install/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Run one line at a time; stop if any fails. The installer automatically rolls back its own changed source files if regression tests fail. ZIP extraction adds only the installer folder and does not overwrite your project source or private files. Test in the Arena at http://localhost:5173/playground?problem=cpp-basics-01. Then stop dev and review the exact changes. The existing Fast Refresh warning in Workspace.tsx is not introduced by this milestone.

## 2. Local and live browser acceptance checks

1. Open C++ Basics / First C++ program: greeting in the Arena. Paste the correct solution or use an existing draft. Run samples; check all three pass.
2. Immediately run samples again without editing. It should avoid the compilation and produce the same three freshly executed results.
3. Edit Hello to Wrong; Run samples must report Wrong output, not replay a previous result. Fix the source and rerun. Try invalid syntax and repair it.
4. Use a custom stdin and expected output, run it, change input, run it again. Confirm output corresponds to the current stdin. Use Stop on a test that takes a while (or a harmless infinite loop) and verify the next valid run succeeds.
5. Change the guide/console tabs, enter a draft and custom test, navigate to Roadmap and back, then refresh. Check the actual persisted draft, selected cases, run history and existing progress. If signed in, confirm the existing cloud-synced data remains accessible; check a second account separately.
6. Verify private Submit remains unavailable in free deployment; public sample success is not a private judge verdict. Check a fresh incognito browser to observe the cold first load, then compare with an immediate unchanged rerun. Do not use a hard refresh between timing repeat runs.

## 3. Commit reviewed files

```powershell
git status --short
git add -- apps/web/src/arena/CodingArena.tsx apps/web/src/arena/arena-model.ts apps/web/src/arena/arena-runner.ts apps/web/src/arena/arena-runtime.ts apps/web/src/arena/protocol.ts apps/web/src/arena/compiler.worker.ts apps/web/src/arena/compiler-pool.ts apps/web/src/arena/warm-toolchain.ts apps/web/src/arena/execution.worker.ts scripts/free-tier/assets.mjs scripts/platform-integration/platform.test.mjs scripts/arena-workspace/arena-workspace.test.mjs scripts/compiler-performance scripts/compiler-performance-install
git diff --cached --stat
git commit -m "Optimize Arena browser compiler performance (54.8.3)"
git status --short
```

If additional tracked/untracked files exist, review and resolve safely before deploying. Never commit plans containing private details, secrets, .dev.vars, database state, generated .wrangler configs or other local backups. After review, `git push origin master` if master is your intended branch. There is no direct GitHub push from the ZIP.

## 4. Render and redeploy the same existing Worker

Use the **open signup plan from the last successful deployment**. If you have intentionally changed enrollment settings, preserve the actual current values rather than using a stale plan. Do not use the old closed plan, create another D1 or OAuth app, rotate secrets, change the free plan, or enable billing.

Run the following in PowerShell one step at a time. If the original $openPlan variable still points to the last successfully deployed plan, you can supply that path instead of typing it. The new plan is saved outside the Git repository.

```powershell
Set-Location D:\DSAverse
$previousPlan = Read-Host "Full path of your last successfully deployed OPEN public plan JSON"
if (-not (Test-Path -LiteralPath $previousPlan -PathType Leaf)) { throw "Plan not found; stop" }
$p = Get-Content -Raw -LiteralPath $previousPlan | ConvertFrom-Json
if ($p.signupOpen -ne $true -or $p.workerName -ne "dsaverse-free" -or $p.databaseName -ne "dsaverse-free" -or $p.origin -ne "https://dsaverse-free.dsaverse-dau.workers.dev") { throw "Wrong plan; stop and verify" }
$p.releaseCommit = (git rev-parse HEAD).Trim()
$compilerPlan = Join-Path $HOME "dsaverse-public-compiler-plan.json"
$p | ConvertTo-Json | Set-Content -LiteralPath $compilerPlan -Encoding ascii
node scripts/public-auth/plan.mjs validate "$compilerPlan"
node scripts/public-auth/plan.mjs render "$compilerPlan" --confirm-render-only
$cfg = (node scripts/public-auth/plan.mjs path "$compilerPlan").Trim()
Write-Host $cfg
pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --config "$cfg"
```

Verify the new dry-run reports the same Worker, D1 binding, origin, GitHub/Google client IDs, unchanged open enrollment limits, JUDGE_ENABLED=false and JUDGE_ADMISSIONS_PAUSED=true. Existing secrets are retained in the same Worker; inspect secret names only if needed. Do not proceed on any error. No database migration is required. After verifying the target and the reviewed config:

```powershell
pnpm.cmd --dir apps/api exec wrangler deploy --config "$cfg"
node scripts/public-auth/smoke.mjs "$compilerPlan" --confirm-public-read-only
```

The last smoke test is read-only. It verifies deployment identity, static assets, database schema, anonymous isolation, OAuth redirects/cookies and disabled judge. It does not perform a real sign-in or compiler run; complete the acceptance checks again on the deployed website. If release issues appear, use Cloudflare's deployment history to restore the previously verified public-auth version (not a legacy GitHub-only deployment or database reset). Keep both release plans and your previous version ID for review.

## Verification record

Verified against the reconstructed deployed source release, with its locked dependency versions, in the test environment:

| Check | Result |
| --- | --- |
| Installer prerequisite/preflight and regression tests | 428/428 passed, 0 failed |
| Production build / TypeScript / release performance audit | Passed |
| Lint | 0 errors; one pre-existing Fast Refresh warning |
| Free asset render | 664 assets; 23,202,572-byte largest asset; compiler routes through Worker: 0 |
| Headless Chromium / old and new rendered free asset layouts, guest fixture API | Passed samples, edited output and error recovery in final version |
| New build with contiguous compiler assets (local layout) | Passed initial, unchanged and edited-source runs |
| New free asset browser | Syntax error, corrected rerun, infinite-loop timeout and cached recovery passed; draft survived Roadmap/Arena navigation |

Illustrative elapsed wall-clock measurements (same test host, sequential Chromium sessions, local static HTTP, not production network; individual measurements, not statistically rigorous): original initial 13.05s, repeat 15.86s, edited 19.12s; final optimized initial 12.44s, repeat 0.54s, edited 7.98s. Cached recovery after execution timeout 0.18s. These timings are not guarantees for slower devices. The test fixture did not perform real OAuth login, use production user data, or deploy any Worker; those require the real-app acceptance checks above.
