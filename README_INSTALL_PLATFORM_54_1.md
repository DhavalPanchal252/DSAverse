# DSAverse 54.1 — Platform Integration Audit installer

This is an incremental update, not a replacement project. Requires milestone 53.3.24 and
Node 22.19+ (the repository lockfile and existing dependencies are preserved).
No GitHub writes are made. Extract into the existing DSAverse project root.

Windows PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Platform_Integration_Audit_Milestone_54_1.zip" -DestinationPath . -Force
node scripts/platform-integration/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/platform-integration/install.mjs }
```

The preflight checks prerequisites and the before/after fingerprints of all changed files,
accepting CRLF checkout differences. Unexpected edits block installation; do not bypass the
check. A backup is created beside the project before changes are made. The 42-suite regression
runner runs without npm dependencies; if verification fails, changed project files are
restored and newly added project files removed. The extracted installer/payload is kept.
A repeat installation of an identical update is a no-op.

After installation:

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm lint
pnpm dev
```

If the Git Bash pnpm shim is broken, use PowerShell and try `pnpm.cmd --version` or
`pnpm.cmd build` instead. The ZIP does not install Node or pnpm.

See the installed README_MILESTONE_54_1.md for detailed scope, evidence, local API setup and
remaining checks. If you later commit the changes yourself, exclude this installer
(`scripts/platform-integration/files/`, `scripts/platform-integration/install.mjs`,
`scripts/platform-integration/manifest.json`, and README_INSTALL_PLATFORM_54_1.md)
unless you specifically want to keep the installer in Git. Review git status first.
