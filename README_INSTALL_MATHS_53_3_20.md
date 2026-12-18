# DSAverse 53.3.20 — Maths (incremental ZIP installer)

This archive contains the seven files from the reviewed Maths milestone, plus a guarded installer. It supports Milestone 53.3.19 and the already-installed 53.3.20 files. It preserves the original curriculum sources, Arena reference programs, routes, UI, database, configuration, credentials, and user progress. No GitHub updates, pnpm install, database migration, or C++ compiler are required for the installer.

## Windows installation (PowerShell)

Use ordinary Windows PowerShell, not Git Bash or an activated Anaconda shell. Stop the development server first. Save the ZIP in your Downloads folder and run:

```powershell
Set-Location D:\DSAverse
node --version
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Maths_Approach_Review_Milestone_53_3_20.zip" -DestinationPath . -Force
node scripts/maths-approaches/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/maths-approaches/install.mjs }
```

Node 22.19.0 or newer is required; the ZIP installer uses Node directly, not pnpm. If the already-installed branch is checked out, the installer reports that the milestone is already installed (a successful no-op). To apply the ZIP to the previous milestone as local changes instead, check `git status` first and use `git switch master` **only if the working tree is clean and that branch is the intended 53.3.19 base**. No branch switch or Git command is necessary to install on your current branch.

The installer checks prerequisites and payload hashes, accepts CRLF Windows line endings, refuses unexpected local changes, creates a backup of overwritten files in a sibling directory and runs 13 targeted Node tests. If a test or file write fails it restores the previous files. The extracted installer and payload remain available. No Git commit or push is performed.

## Start the development server separately

The provided log shows a broken pnpm launcher path under an active Conda Git Bash environment, not a failed Maths install. In a new ordinary PowerShell window try `node --version` and `pnpm --version`. If both work, run `pnpm build`, `pnpm lint`, and `pnpm dev` from D:\DSAverse. If PowerShell still cannot launch pnpm, share the output of `Get-Command pnpm -All`, `node --version`, and `npm --version` before changing package tooling. Do not delete existing dependencies or configuration.

## Coverage

- 9 Maths lessons reviewed (9 functions + 3 original input-reading programs).
- 446/509 lessons reviewed (87.6%); 761 original approach selections; 63 lesson reviews remain.
- The corrected practice references remain separate from original code. GCD's original driver has an undefined function call; count digits, reverse, palindrome and Armstrong originals have documented limitations.
- Full milestone details: README_MILESTONE_53_3_20.md (installed at the project root).

## Verification

The milestone previously passed 85 targeted regression tests, 446 reference program cases, 32,226 original function checks, and 13 standalone original program cases. The installer does not require pnpm, and the full app build, Windows-specific validation, and browser checks remain to be run in the local project.
