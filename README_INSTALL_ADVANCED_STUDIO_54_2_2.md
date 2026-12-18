# Install DSAverse 54.2.2 — Advanced Algorithm Visualizations

Requires milestone 54.2.1 Algorithm Studio and Node >=22.19. Stop the development server first.

PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Advanced_Algorithm_Visualizations_Milestone_54_2_2.zip" -DestinationPath . -Force
node scripts/advanced-studio/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/advanced-studio/install.mjs }
```

Then run pnpm build, pnpm lint and pnpm dev. Open /visualize.

The installer checks prerequisite and payload hashes before writing, creates a source backup, rolls back on failed tests and is a no-op when already installed. No GitHub operations or new application dependencies. Commit the installed source, tests and milestone README when ready.

Read README_MILESTONE_54_2_2.md after installation.
