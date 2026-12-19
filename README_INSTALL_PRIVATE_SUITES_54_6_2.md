# DSAverse 54.6.2 — Incremental installation

Requires installed Milestone 54.6.1. You do not need to enable its runner or complete live isolation tests to install this update. Stop dev servers and back up your project/database.

Extract the ZIP, copy `scripts/private-suites` into `D:\DSAverse\scripts`, and run each command separately in PowerShell:

```powershell
cd D:\DSAverse
node scripts/private-suites/install.mjs --check
node scripts/private-suites/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Confirm the intended local database migration 0004. The installer automatically backs up and protects previous code; no remote deployment. Existing frontend and learner state stay as before. The judge remains disabled by default.

You can generate and validate real private test data locally on Windows without Docker, after installing:

```powershell
$release = Join-Path $env:USERPROFILE "DSAverse-private-54.6.2"
node apps/judge/private-release-cli.mjs generate "$release"
node apps/judge/private-release-cli.mjs validate "$release"
```

Use a new restricted external directory, never include it in Git or browser assets. For repeat generation use a new directory. Read the installed **README_MILESTONE_54_6_2.md** for detailed functionality, all 36 enrolled IDs, release pinning, privacy and deployment requirements. The new runner mode is a development preview pending live sandbox verification. See TEST_RESULTS.txt.
