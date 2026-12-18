# Install DSAverse 54.2.1 — Algorithm Studio

Install milestone 54.1.6 Compact Navigation Rail first. Node >=22.19 required.
Stop the running development server before installation.

PowerShell:
```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Algorithm_Studio_Milestone_54_2_1.zip" -DestinationPath . -Force
node scripts/algorithm-studio/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/algorithm-studio/install.mjs }
```

After successful installation, run `pnpm build`, `pnpm lint`, `pnpm dev`. Open Visualize.
Hash checks reject unexpected local edits; the installer creates a backup, runs tests and rolls back changed source files when checks fail. Identical reinstall is a no-op. Commit the updated application, test and milestone README files when ready. No GitHub operations or new dependencies.

Read README_MILESTONE_54_2_1.md after installation.
