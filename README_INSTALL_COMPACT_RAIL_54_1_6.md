# Install DSAverse 54.1.6 — Compact workspace navigation rail

Install 54.1.5 Premium Workspace Navigation first. Node >=22.19 required.

PowerShell:
```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Compact_Navigation_Rail_Milestone_54_1_6.zip" -DestinationPath . -Force
node scripts/compact-rail/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/compact-rail/install.mjs }
```

Stop and restart pnpm dev. Hash checks reject unexpected local edits. The installer creates a backup, runs regression checks, and rolls back changed project files if the checks fail. Reinstalling identical files is a no-op. Keep the actual updated source and sidebar tests when committing changes.

Read README_MILESTONE_54_1_6.md after installation.
