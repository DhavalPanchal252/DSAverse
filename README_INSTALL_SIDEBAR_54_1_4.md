# Install DSAverse 54.1.4 — Collapsible workspace sidebar

Install 54.1.3 Lesson Archive Link Cleanup first. Node >=22.19 required.

PowerShell:
```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Collapsible_Workspace_Sidebar_Milestone_54_1_4.zip" -DestinationPath . -Force
node scripts/workspace-sidebar/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/workspace-sidebar/install.mjs }
```

Stop and restart pnpm dev.

The installer verifies before/after fingerprints and prerequisites, makes a backup, runs regression tests and restores affected project files if tests fail. Unexpected edits stop the installation rather than overwrite your work. Reinstalling is a no-op. Original sources and account data are untouched.

Read README_MILESTONE_54_1_4.md after installation. The installer payload, install.mjs and manifest.json can be omitted from any later Git commit; retain sidebar.test.mjs.
