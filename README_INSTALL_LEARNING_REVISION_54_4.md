# Install DSAverse Learning Progress & Revision 54.4

Use the project with Arena 54.3.1 already installed. Both variants, with and without the optional 54.1 integration audit, are supported. Use Node.js 22.19 or later. Stop the dev server first. Copy any draft that currently reports a save error before restarting.

Run these commands from PowerShell. Adjust the two paths if needed.

~~~powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Learning_Progress_Revision_Milestone_54_4.zip" -DestinationPath . -Force
node scripts/learning-revision/install.mjs --check
if ($LASTEXITCODE -eq 0) { node scripts/learning-revision/install.mjs }
~~~

The ZIP unpacks the installer and a staged copy of each file. The installer compares hashes with 54.3.1, checks the payload, creates a dated backup next to the project and runs regression tests. If checks fail after copying it rolls back the files it changed. Running it again after a successful install is a no-op.

If preflight reports a changed file, compare your local edits with the corresponding file in scripts/learning-revision/files. Keep your changes until you have reviewed the differences. Do not force-copy the payload. No GitHub action, browser data migration or dependency installation occurs.

After a successful install, run each command separately and stop on any error.

~~~powershell
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
~~~

If your Git Bash pnpm launcher is broken, run the commands from PowerShell. With existing web dependencies installed, you can also use the scripts directly.

~~~powershell
Set-Location D:\DSAverse\apps\web
npm.cmd run build
npm.cmd run lint
npm.cmd run dev
~~~

Use the same localhost port as before. Read README_MILESTONE_54_4.md in the project root for verification steps, the storage boundaries and the revision scheduling rules.

To manually undo an installation, stop the server and open the backup path printed during install. Its rollback.json lists the original files to copy back and the newly added files. Review any edits made since installation before replacing or removing those files.
