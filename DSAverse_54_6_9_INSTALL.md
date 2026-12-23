# DSAverse 54.6.9 — Secure Submission Archival & Recovery

Based on GitHub master 97b1db88211b070a3b2fd33ee0988f2bbef5400f (54.6.8).

Stop the development server. Make a local backup and keep your work on a clean Git baseline. Download the ZIP, then run these steps separately in PowerShell; stop on any error.

```powershell
Set-Location D:\DSAverse

Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Secure_Submission_Archival_Recovery_Milestone_54_6_9.zip" -DestinationPath . -Force

node scripts/judge-archive/install.mjs --check
node scripts/judge-archive/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Confirm the local 0007 migration. The guarded installer will refuse unexpected modifications and automatically restores changed project files if its tests fail. It does not migrate or replace your database. Do not bypass the prereq guard or use --remote. Do not add secrets to Git.

The archive feature, writes and capacity expansion are opt-in. No R2 resources, external account configuration, or secret changes are required for installation. The existing browser Arena, workspace and learning state are unchanged. No user receipt or source is removed by installation. The detailed guide is installed at scripts/judge-archive/guide.md.

The optional disposable emulator test and the staging-only setup/recovery instructions are in the guide. Do not turn on archive writes before independently testing backups of the D1 metadata, encrypted objects and the original encryption key. Do not roll back to an older version after actual archival without a verified recovery plan.
