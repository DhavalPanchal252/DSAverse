# Install DSAverse 54.1.3 — Lesson Archive Link Cleanup

Install 54.1.2 Roadmap Source Cleanup first. Node >=22.19 required.

PowerShell:
```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Lesson_Archive_Link_Cleanup_Milestone_54_1_3.zip" -DestinationPath . -Force
node scripts/lesson-source-cleanup/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/lesson-source-cleanup/install.mjs }
```
Stop and restart pnpm dev.

The installer verifies before/after file fingerprints and prerequisites, backs up changes, runs tests and restores project files if post-install checks fail. Unexpected local edits stop the installer. Reinstalling identical contents is a no-op. Original sources and account data are untouched.

Read the installed README_MILESTONE_54_1_3.md for the change and verification. The installer payload, install.mjs and manifest.json under scripts/lesson-source-cleanup need not be committed; preserve the updated actual test under scripts/roadmap-source-cleanup.
