# Milestone 54.1 — Platform Integration Audit

Baseline: DSAverse master, Git commit 3276fb1e9e33d1c49cb10604061ef1cca8ef000d
(53.3.24 Final Curriculum Audit). No GitHub writes.

## Integration changes

- Prepare all six required browsercc assets automatically before Vite development/build.
  The separate `pnpm compiler:prepare` command remains available. Missing/empty source
  assets fail before copying. The worker uses Vite's configured base URL.
- Arena and compiler worker share validation: nonblank C++ source, max 64 KiB UTF-8 source,
  one to ten dense textual input cases, max 16 KiB per case. Invalid jobs are rejected
  before allocating the worker; posting failures and invalid problem deep links show errors.
- Preserve last known guest/cloud snapshots on storage read failures. Keep pending guest
  changes in memory, merge with the latest readable guest state, and retry on focus or
  reconnect. Failed local storage writes remain visible and can still be lost when closing
  the page before storage recovers. Account queues keep their previous account-scoped behavior.
- Add a consolidated regression runner and read-only HTTP smoke checker.

No database/schema, package dependency, lockfile or lesson-content changes.

## Acceptance evidence

| Check | Result |
| --- | --- |
| Regression tests | 207 passed across 42 current suites |
| Catalog integrity | 508/508 raw originals matched their pinned source bundles byte-for-byte in the review workspace |
| Cross-feature identity | 509 shared lesson keys across roadmap, overview, Arena and allowed API rows |
| Sample transport | 1,527 public samples checked against limits; not all executed |
| Production build | TypeScript and Vite passed |
| Lint | Exit 0; two existing warnings (Workspace export, LessonPage effect) |
| Compiler assets | Six prepared from installed browsercc package |
| SQLite/D1 migration | Local Wrangler migrations apply passed |
| Live HTTP smoke | 44/44, Vite production preview with controlled local API adapter |
| Real browser execution | Array Sum reference compiled using the actual browser C++ compiler; 3/3 samples passed |
| Browser UI | Overview, guest completion/bookmark persistence and overview sync, source/reference switching, invalid Arena deep link, visualizer route passed |
| Synthetic account browser | Guest progress imported with completion/bookmark, guest records preserved, sign-out returned to guest workspace |
| Mobile browser | No page-wide horizontal overflow at 390px on roadmap, lesson solution and Arena |
| Installer safeguards | Full install with 207 tests, repeat no-op, CRLF preflight, local edit/payload/prerequisite rejection, forced-test-failure rollback |

Browser and HTTP checks use a temporary local SQLite adapter running the actual account API code.
The Wrangler development server could not start here due to a sandbox network-interface
error; production Cloudflare, real GitHub OAuth consent/sign-in, deployment and real-account
cross-device sync were not verified. The guest/account test uses only synthetic data.

Build tested under Node 24.24.0 and pnpm 11.25.0 (repository pins 12.29.0) with the frozen
lockfile. Large chunks remain (approximately 3.29 MB main, 4.16 MB Arena, 91 MB compiler
assets). Performance optimization is a separate milestone. The consolidated runner covers
current suites, not every historical fixture/test; browser coverage is selected paths only.

## Local commands (Windows PowerShell)

```powershell
cd D:\DSAverse
pnpm install --frozen-lockfile
node scripts/platform-integration/run.mjs
pnpm build
pnpm lint
pnpm --dir apps/api exec wrangler d1 migrations apply dsaverse --local
pnpm dev
```

With the development servers running, open another terminal:
```powershell
node scripts/platform-integration/smoke.mjs
```

The checker defaults to http://localhost:5173; use --origin http://localhost:PORT to change the local port.
Manually verify real OAuth only after configuring local environment variables and the
GitHub OAuth callback URL as described in the existing account setup documentation.
Do not put secrets in source files, commits, or the ZIP.
