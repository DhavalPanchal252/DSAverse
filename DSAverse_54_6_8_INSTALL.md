# DSAverse Milestone 54.6.8 — Judge Data Retention, Monitoring & Operational Reliability

Requires the corrected 54.6.6 R1 coverage update. GitHub master was checked at 6f2748e0aac7220f1557d51456dc51e4f69dc774 (54.6.7); the guarded local R1 prerequisite protects the 106-contract expansion. If preflight rejects that prerequisite, install R1 successfully before proceeding. No remote changes were made.

Stop dev servers, keep a clean Git working tree, and run each command in order:

```powershell
Set-Location D:\DSAverse

Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Judge_Data_Retention_Monitoring_Milestone_54_6_8.zip" -DestinationPath . -Force

node scripts/judge-operations/install.mjs --check
node scripts/judge-operations/install.mjs

pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local

pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Stop on any error. Confirm only the intended local migration; it adds two partial indexes and changes no stored rows. The installer does not apply migrations, configure tokens, activate monitoring, or enable repair. Follow scripts/judge-operations/guide.md to configure a distinct protected local token and use status, retention review and watch. Repair is optional and disabled by default. No automatic deletion, archival export, cloud deployment or retention quota relaxation ships in this package.
