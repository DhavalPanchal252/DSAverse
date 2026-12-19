# DSAverse 54.6.1 — Install this incremental update

Requires Milestone 54.5 Cloud Sync & State Reliability. Stop servers, back up your project and database.

Copy **only** the included `scripts/judge-infrastructure` directory into `D:\DSAverse\scripts`. In PowerShell:

```powershell
cd D:\DSAverse
node scripts/judge-infrastructure/install.mjs --check
node scripts/judge-infrastructure/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Confirm migration 0003 for your intended local DB. Stop on errors. Installer automatically backs up and verifies targeted code changes. No remote deployments, no database changes by the installer, no frontend changes, no credentials required. Existing Arena and all other pages keep their current behavior and state. The new judge is disabled by default; it is a development-only pilot using shipped Array sum fixtures, not a complete private production judge. Read the installed `README_MILESTONE_54_6_1.md` for the API, dedicated Linux runner setup, security gates and tests. See `TEST_RESULTS.txt` for verified checks and remaining validation.
