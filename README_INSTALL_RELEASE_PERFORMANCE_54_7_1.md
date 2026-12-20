# DSAverse update — 54.7.1
This is an incremental ZIP update over **installed 54.6.4**, not an entire repository. No GitHub update has been made.

1. Stop the local development server (Ctrl+C).
2. Extract the ZIP. Copy the extracted `scripts/release-performance` folder into `D:\DSAverse\scripts` so that `D:\DSAverse\scripts\release-performance\install.mjs` exists. Do not replace the existing repository with the ZIP.
3. Open PowerShell in your existing DSAverse project:
```powershell
cd D:\DSAverse
node scripts/release-performance/install.mjs --check
node scripts/release-performance/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```
4. Open the app at http://localhost:5173 and follow the manual checks in the installed `README_MILESTONE_54_7_1.md`.

No new D1 migration or dependency installation is required if your 54.6.4 dependencies are installed. Do not enable the judge for this update. If the installer reports unexpected local files, stop and preserve your work; the check will not overwrite them. See the sibling backup folder after installation.
