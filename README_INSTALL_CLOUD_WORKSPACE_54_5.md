# Install DSAverse Cloud Sync & State Reliability 54.5

## Before installing

Use the project with 54.4 installed, Node.js 22.19 or later (Node 24 verified). Stop both development servers. Back up your code and existing D1 database; copy any unsaved Arena text first. Do not clear browser site data.

Run from PowerShell. Adjust your project and Downloads paths as needed.

~~~powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Cloud_Sync_State_Reliability_Milestone_54_5.zip" -DestinationPath . -Force
node scripts/cloud-workspace/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/cloud-workspace/install.mjs }
~~~

The installer validates both supported 54.4 variants and payload hashes, backs up modified project files beside the project, and automatically restores them if its local regression tests fail. Running it twice is safe. It never installs dependencies, modifies GitHub, changes credentials, or touches your database. If preflight detects a changed file, do not force-copy: compare the local file with the staged copy under scripts/cloud-workspace/files.

## Apply the new database migration

From the project root, after successful install:

~~~powershell
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
~~~

Run each separately and stop on an error. The binding DB is the default in the documented repository. Verify your database configuration if customized. The migration adds workspace tables and a note-version trigger without replacing existing account/progress rows. **Remote production databases are separate**. Back up and verify the intended remote DB before applying migrations/deploying it yourself. This package does not perform a deployment.

If the pnpm shell wrapper is broken, open PowerShell and run the existing installed Wrangler command from apps/api: ` .\node_modules\.bin\wrangler.cmd d1 migrations apply DB --local `. From apps/web you may run npm.cmd run build, npm.cmd run lint, and npm.cmd run dev; open a second terminal in apps/api for npm.cmd run dev. Do not use a different browser origin if you wish to keep browser-local data.

## After restart

Sign in using your existing configured GitHub account. Go to Account. Use Import guest workspace to explicitly copy prior legacy Arena drafts/test cases/local history into your account; old keys remain untouched. Existing signed-in 54.4 learning journal and goal sync automatically. Use Compare versions for conflicts. Export private device/cloud backups if desired.

Read README_MILESTONE_54_5.md for sync boundaries, migration details, verification and recovery. The backup printed by the installer contains a rollback.json describing the project code rollback; it does not roll back a database migration. The additive tables can remain if you revert code. Back up DB data separately.
