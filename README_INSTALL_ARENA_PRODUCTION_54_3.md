# Install DSAverse 54.3 — Coding Arena Production Upgrade

Requires milestone 54.2.2 and Node >=22.19. Stop the development server first.

PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Coding_Arena_Production_Upgrade_Milestone_54_3.zip" -DestinationPath . -Force
node scripts/arena-production/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/arena-production/install.mjs }
```

Then run pnpm build, pnpm lint and pnpm dev. Open /playground.

The installer checks prerequisite and payload hashes, backs up replaced files, rolls back on failing tests and is a no-op when already installed. It supports the baseline with or without the optional platform integration audit. No GitHub operations, new application dependencies or changes to browser storage.

Read README_MILESTONE_54_3.md after installation.
