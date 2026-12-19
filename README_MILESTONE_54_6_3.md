# DSAverse 54.6.3 — Arena submission experience

This incremental code update builds on installed 54.6.2. It does not enable judging, create private cases, deploy to Cloudflare, or execute learner programs on a server. The existing public browser compiler, public sample grading, lesson completion, notes, bookmarks, revision, cloud sync, and navigation behavior are retained.

## Install on Windows

Stop development servers. Back up your project and your intended local database. Extract the ZIP to a temporary folder. Copy only the included `scripts/submission-experience` folder into `D:\DSAverse\scripts`. In PowerShell, run separately, stopping on any error:

```powershell
cd D:\DSAverse
node scripts/submission-experience/install.mjs --check
node scripts/submission-experience/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Prerequisite: installed 54.6.2 and its required D1 schema, including `0004_judge_release_sets.sql`. If the earlier migration was skipped, with the server stopped apply the pending local migrations first using `pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local`. Check that it targets the intended local database. **54.6.3 adds no migrations, dependencies, environment variables or lockfile changes.** Never use --remote as part of this installation. No .env, .dev.vars, database, private test suites, source archive or generated build assets are included. The installer checks exact prerequisite and destination hashes, protects local changes, backs up changed files, verifies the payload, runs regression tests, and rolls code back if a test fails.

## What's new in Arena

- On a curriculum problem, Submit and Submissions are visible alongside the independent Run code, Run samples, Test cases, Results and local History controls. Free coding uses the existing compiler, not the judge.
- Sign-in, unavailable session, disabled judge, offline runner and unenrolled problem states are explicit. Submit opens the explanation without posting when unavailable. The existing local run controls continue working.
- When an authenticated, matching configured judge is ready and the problem is enrolled, Submit sends only a C++20 source snapshot, problem ID, language and a unique request ID. The UI validates source length and never sends custom test inputs, cloud documents or local results. Submitting does not mark a lesson complete, reset progress or change code.
- Account/problem-specific server history is distinct from browser run history. Queued, judging, accepted, wrong answer, compilation/runtime errors, resource limits, judge error and cancellation show only server-reported status. The selected receipt and console tab are remembered within the browser tab's navigation session, including reloads. History and immutable source remain server-side, so reopening on another device can read them after authentication. Older rows are loaded on demand.
- While the workspace is open and visible, the history and selected receipt refresh periodically. Do not infer a final verdict from the local sample results. Cancel requires confirmation and waits for the server result. Restore code also requires confirmation, edits the ordinary existing workspace draft, and keeps custom cases and run history. Any cloud conflict still follows the established workspace conflict policy.
- Before the first POST, an exact account/problem-scoped snapshot and request ID must be saved in browser localStorage. If storage is denied or invalid, new posts are blocked. If the acknowledgement is lost, the UI checks the server by request ID, read-only. A network error leaves the snapshot available across reloads and navigation. Explicit “Retry same request” sends the same immutable snapshot/id; it never silently sends edited code or auto-submits on resume. “Discard recovery” removes only the browser record after confirmation; the server job, if any, remains. Recovery is device-local; browser storage clearing or private browsing can erase it. Pending code is in local browser storage and is not encrypted or cloud synced, just like local drafts; it is filtered by account and problem and remains on that device when signed out. Use a trusted browser profile. The server remains the source of truth for accepted receipts.
- Preview verdicts remain **public pilot** or **private preview**; neither is official completion. In private preview, failed case count, outputs and time are not exposed. The existing 54.6.2 release enrollment and backend rate/queue limits remain authoritative. No hidden case data, expected outputs or runner credentials enter the browser.

## API additions (backwards compatible)

- GET /api/judge/submissions?problemId=<id>[&before=<cursor>] — optional validated filter; account scope, existing pagination and summary view.
- GET /api/judge/submissions/request/<requestId> — account-scoped immutable receipt lookup, 404 for unknown/other account. Does not create a submission; existing queue expiry maintenance remains in effect.
- Submit/cancel/auth/runner routes and existing security model are unchanged. Judge stays disabled unless the operator has separately enabled a valid release and matching runner according to 54.6.1–54.6.2.

## Local acceptance checklist (no sandbox required)

1. Start the application. Open a roadmap lesson, enter Arena. Without sign-in, click Submit; the panel explains sign-in without a POST. After sign-in with default settings, expect Judge disabled. Run public samples as before.
2. Change the draft, add/rename a custom case, choose a guide/console tab, resize panels, navigate to Roadmap and back. Reload; check draft, custom cases, layout and selected problem remain as before. Server submissions and local History remain separate.
3. If you later connect a matching isolated runner (not required for this update), verify ready on an enrolled problem and unavailable on an unenrolled problem. Submit a known correct solution and a known wrong solution. Observe queued/judging/final verdict. Check that private wrong-answer counts are hidden and roadmap completion is unchanged.
4. During a submission, interrupt connectivity and navigate away. Reopen, confirm the recovery item or existing server receipt. Do not create a new request to retry. Click Retry same request only if needed; check one server record. Check older source restoration confirms first. Sign into a different account and confirm no prior user's history or recovery item is displayed.
5. Test narrow viewport, light/dark theme and keyboard navigation on your actual browser before publishing. See TEST_RESULTS.txt for executed checks and limitations. Browser rendering/interactive smoke and actual gVisor/Docker execution require separate host verification before enabling a public service.

No part of this update should be interpreted as production deployment certification. Keep judging disabled until your isolated runner, release, security and operational checks are complete.
