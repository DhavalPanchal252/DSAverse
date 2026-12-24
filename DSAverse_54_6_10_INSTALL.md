# DSAverse 54.6.10 R1 — Automated Judge Maintenance & Disaster Recovery

This revision fixes Windows SQLite test teardown: close every connection before removing disposable test files. It retains the original 12 maintenance tests and adds one explicit cleanup regression. The original production payload is unchanged. It can also correct a successfully installed original 54.6.10.

Requires local 54.6.9 (Secure Submission Archival & Recovery), with migration 0007 applied. GitHub master was still at 54.6.8, commit 97b1db88211b070a3b2fd33ee0988f2bbef5400f, when the next incremental release was prepared. No GitHub or cloud changes are made by this ZIP.

Stop running development processes, maintain a backup of important data, and keep a clean Git baseline. If you have not installed 54.6.9, install that ZIP first and apply 0007 locally.

Run each command individually in PowerShell. Stop on any error; do not bypass the preflight guard.

```powershell
Set-Location D:\DSAverse

Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Automated_Judge_Maintenance_Disaster_Recovery_Milestone_54_6_10_R1.zip" -DestinationPath . -Force

node scripts/judge-maintenance/install.mjs --check
node scripts/judge-maintenance/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

No new migration. The installer verifies 54.6.9 prerequisite files, backups, checks file hashes and runs the full regression suite; on failed tests it rolls back changed project files. Existing UI, account/workspace data, Arena drafts/test cases, progress, notes, bookmarks and submissions are unchanged. Automation and budgets are disabled by default. A live production backup, archival, repair or timer is never started during installation.

Once existing local operations token and trusted DSAVERSE_JUDGE_URL are configured in the same terminal (as in 54.6.8):

```powershell
node scripts/judge-maintenance/maintenance.mjs status
```

Offline synthetic recovery rehearsal (no real accounts or Cloudflare connection):

```powershell
node --test scripts/judge-maintenance/maintenance.test.mjs
```

Read scripts/judge-maintenance/guide.md before configuring any staged maintenance or production backup procedure. The tool verifies independently supplied backups; actual backup acquisition, protected storage and production restoration remain operator-run. Do not enable automated archival or repair on a live environment without completing staging and backup/key recovery gates.
