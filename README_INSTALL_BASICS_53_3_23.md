# DSAverse 53.3.23 — C++ Basics and Patterns incremental ZIP installer

Apply after STL review (53.3.22). No GitHub update, pnpm install, database migration, or compiler is required. Save the ZIP to Downloads, stop a running dev server and open Windows PowerShell:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Basics_Patterns_Approach_Review_Milestone_53_3_23.zip" -DestinationPath . -Force
node scripts/basics-approaches/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/basics-approaches/install.mjs }
```

Node 22.19.0 or newer is required. The installer verifies previous milestone and payload hashes, refuses unexpected local edits, backs up replaced files in a dated sibling directory, runs 13 targeted tests and rolls back if installation fails. An already-installed milestone is a successful no-op. No Git commit or push is performed.

All 31 Basics and Patterns lessons are reviewed with 32 original selections (29 input-driven main programs, one fixed demonstration, two functions). Coverage is 505/509 (99.2%), 821 original selections, four exceptional entries remaining. See README_MILESTONE_53_3_23.md after installation.

Start the app with `pnpm dev` only after confirming your pnpm launcher works. The original pinned sources, authored editorials, references, routes, configuration, database and saved progress are unchanged.
