# DSAverse — Milestone 52: Account and Cloud Roadmap Progress

Incremental package for the 509-lesson application after the verified Milestone 50 and Roadmap Resources Milestone 51. It preserves the existing curriculum, YouTube/LeetCode/GFG links, visualizer, Coding Arena, guest mode, and dashboard. It is independent of the earlier production-foundation patch.

## What's delivered
- Optional GitHub OAuth sign-in (public identity only; no GitHub password collected).
- Account page in the existing sidebar, real authenticated API sessions, separate guest and account progress.
- D1 database migration for users, hashed session tokens, checklist rows, and mutation receipts.
- Roadmap completion, notes and bookmarks synchronized with the existing overview and progress dashboard.
- Guest import is a deliberate action. It copies missing cloud rows, never overwrites existing cloud rows, and retains guest records.
- Offline account mutations use an account-scoped local outbox and retry on reconnect, focus, and while pending. Pending changes survive reload if browser storage is available. Field-level edits preserve unrelated fields; the last server-accepted same-field edit wins. Receipts prevent a delayed retry of an accepted operation from overwriting a later edit.
- Signed-in account state is separated from guest state and from other accounts.
- Secure HTTPS host-only cookies, HttpOnly, SameSite=Lax, expiring sessions, SHA-256 session hashes, OAuth state and PKCE, same-origin mutation validation, expected account ID, allowlisted lesson keys, bounded bodies and parameterized SQL. OAuth access tokens are not retained.
- Existing internal sample runs remain practice, not verified submissions. Authoritative submission history belongs to the judge milestone.

## Step 1 — Install on Windows

Stop the web and API dev servers. In PowerShell:

```powershell
cd D:\DSAverse
git status
Expand-Archive -Path "$HOME\Downloads\DSAverse_Account_Cloud_Sync_Milestone_52.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/account-sync/install.mjs
```

Adjust the Downloads path if needed. The installer validates the actual 509 stable keys, the M51 resource components, all payload hashes, and expected original application file hashes. It stops without changing application files if it encounters conflicting local edits. It creates a timestamped backup in the parent directory including rollback.json. The same payload can be installed repeatedly before custom configuration without changing files. Once you edit wrangler.jsonc, rerun only after reviewing the configuration; the installer deliberately refuses to overwrite changed files.

## Step 2 — Configure D1 locally

The existing Wrangler config now declares a `DB` binding and a `migrations` directory. The UUID in wrangler.jsonc is a local placeholder, NOT a real deployed database ID.

With project dependencies installed:

```powershell
pnpm --dir apps/api exec wrangler d1 migrations apply DB --local
```

The migration creates tables without deleting existing data. Use local D1 for local testing. If your Wrangler requires a real database ID for binding, authenticate to your own Cloudflare account, run the following and replace only the placeholder database_id with the returned ID, retaining binding DB and app origin:

```powershell
pnpm --dir apps/api exec wrangler login
pnpm --dir apps/api exec wrangler d1 create dsaverse
```

Then run the local migration again. Do not run a remote migration or deploy as part of the initial local test.

## Step 3 — Configure GitHub OAuth

Create a GitHub OAuth App at https://github.com/settings/developers (OAuth Apps → New OAuth App). Set the following for local development:

- Application name: DSAverse Local
- Homepage URL: http://localhost:5173
- Authorization callback URL: http://localhost:5173/api/auth/github/callback

GitHub provides a Client ID. Generate a Client Secret in your own developer settings. Copy the template and edit only the local file:

```powershell
Copy-Item apps/api/.dev.vars.example apps/api/.dev.vars
notepad apps/api/.dev.vars
git check-ignore apps/api/.dev.vars
```

Expected contents:

```dotenv
GITHUB_CLIENT_ID=your_actual_client_id
GITHUB_CLIENT_SECRET=your_actual_client_secret
```

Keep the actual secret on your machine. Never paste it into chat, commit it to GitHub, place it in the frontend, or edit the example with the real secret. The existing repo ignores .dev.vars. If git check-ignore does not print the path, ensure the secret is ignored before doing anything with Git. Sign in through the provider's web interface. GitHub OAuth is the only provider in this milestone; Google/email can be implemented later if desired.

The exact browser origin is http://localhost:5173, not 127.0.0.1. The existing Vite /api proxy sends requests to the Worker on port 8787, keeping the UI and API same-origin from the browser.

## Step 4 — Run and verify

Open two PowerShell terminals in D:\DSAverse:

```powershell
pnpm dev:api
```

```powershell
pnpm dev:web
```

Visit http://localhost:5173/account. Before adding OAuth credentials, the account page reports that sign-in is unconfigured, and guest mode still works.

Manual smoke test:
1. Mark a lesson complete, bookmark it and write a test note in guest mode.
2. Click the account link in the sidebar and choose Continue with GitHub.
3. After OAuth callback, sign-in should show your GitHub username. Import guest progress if desired.
4. Open Roadmap and My progress; verify values match. Toggle completion back off, edit/delete a note, and remove bookmark. Wait for Synced to cloud.
5. Open a separate browser profile and sign into the same GitHub account. Verify the same values; do not confuse browser local D1 with an internet-accessible cloud database.
6. Sign out; verify guest progress is unchanged. Another account should never display the first account's records.
7. With an authenticated tab, temporarily stop the local API and make a change. Verify pending status. Restart API and use Sync now. Reload and verify the saved state.
8. Verify the YouTube/LeetCode/GFG, Solve, Source, Notes and Save columns still work.

Note: a local D1 database is persistent on the development machine, not remotely accessible from other physical devices. Two browser profiles on the same local app can exercise session independence. True cross-device sync needs a deployed same-origin app plus the production D1 binding.

## Automated verification

```powershell
node --test scripts/account-sync/account-sync.test.mjs scripts/roadmap-resources/resources.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/advanced-strings/advanced-strings.test.mjs scripts/compiler/arena.test.mjs
pnpm lint
pnpm build
```

The account tests use real in-memory SQLite for SQL semantics via node:sqlite, a small D1 interface adapter, mocked GitHub OAuth responses, and browser storage/fetch adapters. The first 14 tests are account-specific; 20 existing regression tests also pass (34 total). Node 22.19+ is recommended per the repository engines. The real Vite build and live GitHub/D1 test require your dependency-installed checkout and provider setup; they were not executed in the available environment.

## Production deployment later
Create a separate GitHub OAuth App for the HTTPS production domain. Configure APP_ORIGIN to the exact HTTPS frontend origin, register CALLBACK /api/auth/github/callback on that origin, replace the placeholder database ID, and set secrets with Wrangler secret management. Serve the frontend and /api on the same origin. Apply the migration to the intended real D1 database only after review and backup. A successful health endpoint alone is not proof of a configured auth/D1 deployment.

No account credentials, secrets or database IDs are included. The local patch has not deployed any resources. Existing free-tier quotas are subject to change. Before public launch add production abuse/rate controls, an account deletion/export policy, database backup/monitoring, retention policy for mutation receipts (currently retained for safe retries), CSRF/session integration testing in the real browser, and a security review.

Authoritative references:
- GitHub OAuth web flow: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- PKCE: https://blog.github.com/changelog/2025-07-14-pkce-support-for-oauth-and-github-app-authentication/
- D1 migrations: https://developers.cloudflare.com/workers/wrangler/commands/d1/
- Cloudflare dev secrets: https://developers.cloudflare.com/workers/local-development/environment-variables/

## Rollback and future changes
The installer changes only the 16 files listed in its manifest, including new files and two M51 test-package metadata files. It does not alter the problem registry or source catalog. To roll back, restore files in the backup manifest and remove new application files listed in that manifest. Keep the backup and Git checkpoint. Rolling back source code does not delete D1 data; never drop the database merely to revert UI code.

To extend the curriculum later, regenerate apps/api/src/allowed-rows.ts from stable roadmap keys (source:path or problem:id), update tests and deploy the API and frontend together. Existing user data remains tied to stable keys. To add another sign-in provider later, keep the existing internal stable user ID, perform deliberate account linking, and avoid silently merging distinct identities.
