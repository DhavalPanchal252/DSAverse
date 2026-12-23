# DSAverse — Milestone 54.6.6 R1

Private Judge Coverage Expansion (after 54.6.7 Production Judge Scalability). R1 replaces the original archive. It fixes the clock-dependent lease recovery test without changing production scheduling, lease handling or security. It works on the rolled-back 54.6.7 baseline or an already-installed original 54.6.6. All regression assertions remain active.

Verified against master commit 6f2748e0aac7220f1557d51456dc51e4f69dc774. This is an incremental, guarded update; do not copy individual payload files over locally modified source. Stop the dev server and keep a clean Git working tree before installing.

From PowerShell:

```powershell
Set-Location D:\DSAverse

Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Private_Judge_Coverage_Expansion_Milestone_54_6_6_R1.zip" -DestinationPath . -Force

node scripts/judge-coverage/install.mjs --check
node scripts/judge-coverage/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Run each line separately and stop on an error. The installer checks the source baseline and payload, backs up affected files, runs regressions and rolls back on failure. No new migration. No changes to frontend or saved workspace state. See scripts/judge-coverage/guide.md after installation for the optional, operator-only private release generation/validation procedure and rollout limits. The ZIP contains no generated private tests, credentials, database, or node_modules. Nothing is deployed or enabled automatically.
