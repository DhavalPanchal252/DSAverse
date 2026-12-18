# Install Milestone 54.1.1 — Persistent Navigation State

Incremental update for DSAverse after 53.3.24, with or without milestone 54.1.
Requires Node 22.19 or later. No dependencies, GitHub writes or database changes.

Open Windows PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Persistent_Navigation_State_Milestone_54_1_1.zip" -DestinationPath . -Force
node scripts/navigation-state/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/navigation-state/install.mjs }
```

The installer checks fingerprints of the required baseline and every changed file.
Unexpected local changes cause a safe stop; no project files are overwritten on failed
preflight. It backs up replaced files alongside the project, then runs navigation and
roadmap/lesson tests. Failed tests trigger rollback. Reapplying the same update is safe.
The extracted installer itself remains available for inspection.

Stop the old dev server and restart:

```powershell
pnpm build
pnpm lint
pnpm dev
```

If the Git Bash pnpm shim is broken, use PowerShell and try pnpm.cmd instead.
See README_MILESTONE_54_1_1.md for scope and manual verification. If you later commit
changes yourself, you can omit the extracted installer payload and manifest by excluding
scripts/navigation-state/files/, scripts/navigation-state/install.mjs,
scripts/navigation-state/manifest.json and this install README from staging. Do keep the
installed navigation-state.test.mjs and navigation source files.
