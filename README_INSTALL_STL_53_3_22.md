# DSAverse 53.3.22 — STL incremental ZIP installer

Apply after the Hashing review (53.3.21). No GitHub update, pnpm install, database migration, or compiler is needed to install. Save the ZIP to Downloads, stop a running dev server and open normal Windows PowerShell:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_STL_Approach_Review_Milestone_53_3_22.zip" -DestinationPath . -Force
node scripts/stl-approaches/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/stl-approaches/install.mjs }
```

Node 22.19.0 or newer is required. The installer verifies the previous milestone and payload hashes, refuses unexpected local edits, backs up replaced files in a dated sibling directory, runs 13 targeted tests and rolls back if installation fails. An already installed milestone is a successful no-op. No Git commit or push is performed.

Coverage: all 22 STL lessons reviewed (21 fixed main examples, including a declaration-only example and an unbuildable original, and one real comparator). 474/509 lessons reviewed (93.1%), 789 source selections, 35 entries remaining. See README_MILESTONE_53_3_22.md after installing for lesson details and native checks.

Start the app with `pnpm dev` only after confirming your local pnpm launcher works. This installer does not depend on pnpm or native GCC. The original source files, authored editorials, reference solutions, routes, database, configuration and stored user progress are unchanged.
