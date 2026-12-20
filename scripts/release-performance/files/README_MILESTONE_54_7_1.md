# DSAverse — Milestone 54.7.1: Frontend Performance & Release Readiness

Prerequisite: the installed Milestone 54.6.4 Arena UX and Reliability Polish.

## What's improved
- The Overview, Roadmap, Progress, Account, and Algorithm Studio no longer eagerly import all 509 full lesson records. An automatically generated, compact curriculum index retains the original order, IDs, titles, difficulty, modules, and source paths. The complete statements, hints, examples, editorials, starter code, reviewed approaches and solutions are still present and load when required.
- Lesson content and the Practice/source-library routes load on demand. The existing Arena and Algorithm Studio lazy loading is retained. The full Monaco editor and browser C++ compiler are **unchanged**.
- Lazy route loading is isolated from the workspace shell: the account provider, search, navigation, theme and scroll memory remain mounted. Slow-loading pages wait before restoring scroll; a failed page presents a reload/back option without automatically clearing storage or refreshing the app.
- Production builds generate a Vite manifest and audit the transitive initial asset graph. Builds fail if the initial gzip-compressed JavaScript exceeds 180 KiB, CSS exceeds 40 KiB, a lazy route/editor leaks into the initial bundle, or manifest assets are missing. This is a loading budget, not a guarantee of device/network speed.

## Measured production build (same lockfile and build tool)
| Initial assets | 54.6.4 | 54.7.1 |
| --- | ---: | ---: |
| JavaScript (raw bytes) | 3,367,915 | 559,221 |
| JavaScript (Node gzip bytes) | 670,321 | 153,592 |
| CSS (raw bytes) | 130,586 | 130,586 |
| CSS (Node gzip bytes) | 22,882 | 22,882 |

Initial JavaScript is approximately 77.1% smaller compressed. The full lesson content and Monaco still use substantial chunks **when requested**. Vite's existing large-chunk advisory remains; it has not been suppressed. The production bundle audit measures entry assets, not API responses, public catalog files or lazy assets visited later.

## State and compatibility
- All 509 catalog lesson IDs, source paths, stable learning keys, and grading behavior are preserved. Public output comparison has merely moved into a lightweight shared module, with the former exports retained.
- No dependency update, migration, new API endpoint, environment variable, account/session-reset, private test suite change, judge activation, or deployment. No storage keys changed. Keep existing D1 files, .env files, browser storage, and the existing judge configuration.
- Existing local/cloud drafts, custom cases, public history, submissions, roadmap filters, notes, bookmarks, theme, side rail, review scheduling, and visualizer states use the same storage formats.
- The editor/runner and judge backend are unchanged. Real sandbox activation and production load testing are still separate tasks.

## Run/install
From the repository root in PowerShell (stop the running dev server before applying):
```powershell
node scripts/release-performance/install.mjs --check
node scripts/release-performance/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```
The build automatically regenerates the index, prepares the compiler, runs TypeScript/Vite and then the asset audit. Dev also regenerates the index on startup. After curriculum edits while the dev server runs, execute `node scripts/release-performance/generate-index.mjs` (or restart dev) and commit the generated `apps/web/src/arena/problem-index.ts` alongside the content changes. Do not edit the generated index directly. To verify without rewriting: `node scripts/release-performance/generate-index.mjs --check`. Use Node 22.19+ as required by the existing repo.

Optional explicit performance audit after build: `node scripts/release-performance/audit.mjs`. It prints exact raw/gzip byte counts and checks every manifest asset.

## Manual acceptance
1. Open DevTools > Network, clear cache, then open Overview and Roadmap. There should be no requests for the full problems, lesson, Monaco, or compiler worker chunks.
2. Search for Solid square of stars, bookmark it, open its Solution, then go Back. The filter, open sections, saved bookmark and scroll should remain.
3. Open Practice, set a filter, navigate to Roadmap or Arena, then return; the filter must remain. Try an existing original source and module deep link.
4. In Arena, create/edit a draft and custom case, select a console/guide tab, set a splitter position, and switch pages or reload. Run public samples and verify History stays distinct from Submissions. Existing server-judge disabled behavior should remain.
5. In DevTools, block a lazy lesson JavaScript asset (production preview). Navigation should show the recovery page while the shell stays available; unblock the request and choose Reload page. The site must not automatically erase or reset storage.

The installer verifies the exact baseline and payload hashes, backs up changed files, runs existing regression tests, and rolls back its changes if those checks fail. Never force an overwrite of an unexpected local edit; compare and merge instead. Archive the backup folder until you have completed your manual verification.
