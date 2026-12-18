# Install DSAverse 54.1.2 — Roadmap Source Cleanup

Install milestone 54.1.1 Persistent Navigation State first (54.1 Integration Audit is optional).
Requires Node 22.19+.

In PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Roadmap_Source_Cleanup_Milestone_54_1_2.zip" -DestinationPath . -Force
node scripts/roadmap-source-cleanup/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/roadmap-source-cleanup/install.mjs }
```

The preflight checks expected file fingerprints (including CRLF-normalized content).
Unexpected local edits stop installation without changing project files.
It backs up replaced files, applies the update, runs tests and rolls back if tests fail.
Repeated installation of identical contents is a no-op.

Restart your server (stop the old pnpm dev process first):

```powershell
pnpm build
pnpm lint
pnpm dev
```

No raw source code, lesson, account progress, dependency or database changes.
See README_MILESTONE_54_1_2.md for the full audit. The extracted installer payload
(scripts/roadmap-source-cleanup/files/, install.mjs and manifest.json) need not be
committed when you choose to commit project changes. Do keep the installed new test.
