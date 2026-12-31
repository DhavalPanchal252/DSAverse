# Milestone 54.8.1 — Multi-provider public authentication

## Scope and release gate

Prerequisite: installed 54.6.12 Zero-Cost Deployment & Free-Tier Optimization (the user's deployed release f73db3969fbdab84240e7dff31a0f56d40e1da22). This installer changes source files only, validates prior file hashes, backs up modified source files, and runs regression tests. It refuses unexpected edits. It never changes the cloud Worker, existing secrets, database, local Wrangler config, or student records. Existing local/legacy and staging login keep their original GitHub-only configuration. Public mode is a separately rendered configuration of the **same** free Worker and D1.

- Existing GitHub users retain their exact canonical IDs and all associated progress, notes, draft code, cases, bookmarks, history, receipts and device storage. Migration 0009 only adds provider mappings and indexes/triggers.
- Google-only users get isolated canonical IDs. Google and GitHub can both sign into one workspace only after explicitly connecting the second provider from Account while recently authenticated. Sign out and back in, then connect within 10 minutes. If both identities already have separate workspaces, linking refuses; there is no automatic data merge or email matching. Unlink is deliberately not offered in this release. Do not create two accounts if you want one workspace.
- Login uses OAuth authorization code, PKCE S256, state, secure host-only HttpOnly cookies, and Google's cryptographically verified OIDC ID token with nonce, issuer, audience, lifetime and stable subject. No provider access token, password or email is stored. GitHub requests public profile only; Google requests openid and profile. Synthetic OAuth tests do not replace real provider tests.
- Public signups are explicitly paused or open. Existing accounts can sign in when new signups are paused or capped. Start at 20 total accounts / 10 new per UTC day (including any users created earlier that day); raise after a small pilot to 50, 100, then 300, at up to 30 new/day. Bounds are 1–500 total and 1–100/day. This is enrollment control, not DDoS protection or a guarantee of availability. Monitor actual Cloudflare Workers and D1 quotas, rejected requests and latency. On free plans quota exhaustion may interrupt cloud sync/auth; device records stay local. No paid Worker, paid container, or server judge is enabled. Do not upgrade any plan.
- Google authentication depends on your own Google OAuth app configuration and Google's applicable policies. Use an external audience if eligible. Some projects require branding verification or authorized domain ownership; a workers.dev subdomain may encounter restrictions. If Google blocks your redirect or domain, **keep Google disabled** and proceed with public GitHub sign-in. Do not buy a domain or enable billing solely for this update.

## 1. Install locally

Stop pnpm dev. In PowerShell at the project root:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Multi_Provider_Public_Authentication_Milestone_54_8_1.zip" -DestinationPath . -Force
node scripts/public-auth/install.mjs --check
node scripts/public-auth/install.mjs
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
git status --short
```

Only proceed on success; stop on any test failure or unexpected files. Never commit secrets, .dev.vars, generated .wrangler, database state, OAuth plan secrets or local backups. Review and commit the changed source, migration and new scripts. The release planner requires a clean Git commit matching the plan and a built app. You may commit the milestone installer/payload as with prior milestones, or remove the duplicate payload only after keeping your downloaded ZIP. The source files and install guide must be retained. Your local login still uses the local GitHub OAuth app; do not replace its credentials with production credentials.

## 2. Create Google credentials (optional)

Google Cloud console: https://console.cloud.google.com/auth/overview
Create/select a project without enabling billing. Configure Branding and Audience (external if student users are outside your Google organization); use your own contact information and only basic profile scopes. Create OAuth client ID of type **Web application**. Set the exact redirect URI:
`https://dsaverse-free.dsaverse-dau.workers.dev/api/auth/google/callback`.
If asked for an authorized JavaScript origin, set `https://dsaverse-free.dsaverse-dau.workers.dev`. This app uses server redirects, not client-side Google tokens. For initial testing, add your test Google accounts if required. External testing mode is restricted to configured test users; publish the consent configuration according to Google's requirements before general student access. Verification/branding/redirect rules are provider-controlled; if blocked, do not weaken security or pay to bypass. Use GitHub-only mode (googleClientId = null) until resolved.

Keep Google client secret private. Do not share it in chat, GitHub or screenshots. The existing production GitHub OAuth client and secret can stay as-is; its callback remains `/api/auth/github/callback`. Existing pilot allowlist secret can remain for rollback; it is ignored for free-public enrollment and is not an authorization bypass in pilot mode.

## 3. Render closed plan first

Use the previously verified plan in your home directory and same Worker/database/production origin. Do not create another database. Replace the Google client ID only if the Google OAuth app is configured.

```powershell
Set-Location D:\DSAverse
$old = Get-Content -Raw "$HOME\dsaverse-free-plan.json" | ConvertFrom-Json
$plan = "$HOME\dsaverse-public-plan.json"
$google = Read-Host "Google OAuth Client ID (Enter to leave disabled)"
if ([string]::IsNullOrWhiteSpace($google)) { $google = $null }
$p = [ordered]@{
    version = 1
    releaseCommit = (git rev-parse HEAD).Trim()
    origin = $old.origin
    workerName = $old.workerName
    databaseName = $old.databaseName
    databaseId = $old.databaseId
    githubClientId = $old.githubClientId
    googleClientId = $google
    signupOpen = $false
    accountLimit = 20
    dailyEnrollment = 10
}
$p | ConvertTo-Json | Set-Content -LiteralPath $plan -Encoding ascii
node scripts/public-auth/plan.mjs validate "$plan"
node scripts/public-auth/plan.mjs render "$plan" --confirm-render-only
$cfg = (node scripts/public-auth/plan.mjs path "$plan").Trim()
```

If render indicates an existing reviewed config with the exact same plan, use the reported path; do not overwrite generated files or reuse old build output with a new commit. Check `apps/api/$cfg` has same Worker `dsaverse-free`, D1 `dsaverse-free`, database ID from old plan, APP_ENVIRONMENT free-public, FREE_PUBLIC_SIGNUPS false, JUDGE_ENABLED false, JUDGE_ADMISSIONS_PAUSED true, API-only Worker asset routing and no paid resources. Ensure your Cloudflare account and free plan are correct with Wrangler whoami and d1 list.

## 4. Back up and migrate the real database only when ready

The following commands intentionally operate on your deployed database/Worker. Run them manually, one at a time, after confirming the correct target and backup location. The D1 export contains private user data; keep it outside Git and protect it. If a backup or migration fails, stop. The migration is additive, not a destructive reset.

```powershell
pnpm.cmd --dir apps/api exec wrangler d1 export dsaverse-free --remote --config "$cfg" --output "$HOME\dsaverse-free-before-54.8.1.sql"
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --remote --config "$cfg"
pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --config "$cfg"
pnpm.cmd --dir apps/api exec wrangler deploy --config "$cfg"
```

If you included the Google client ID, upload the matching secret into this existing Worker, not into the config file. Paste the secret at Wrangler's masked prompt.
```powershell
pnpm.cmd --dir apps/api exec wrangler secret put GOOGLE_CLIENT_SECRET --config "$cfg"
```

The GitHub secret should already be present; verify names only with `wrangler secret list --config "$cfg"` invoked in the apps/api directory (or with pnpm --dir as above). Do not delete or rotate the existing secret unless it is compromised. If Google was left disabled, no Google secret is required.

```powershell
node scripts/public-auth/smoke.mjs "$plan" --confirm-public-read-only
```

Smoke is read-only; checks the release, migration readiness, limits and providers, anonymous isolation, judge disabled, OAuth redirects and cookies, deep-link SPA, static compiler headers. It does not complete Google or GitHub login.

## 5. Verify real accounts before open enrollment

Open https://dsaverse-free.dsaverse-dau.workers.dev/account. Sign in with the GitHub account that has saved lessons. Check old progress/notes, Arena code, test cases and bookmarks. If Google is configured, while signed in click Connect Google, choose your own Google profile, and confirm. Sign out, click Continue with Google, then confirm the **same** saved workspace. Try other existing accounts separately. Verify normal sign-out, refresh and guest mode, navigation, and browser-based C++ Run samples. Public signups remain closed during this test. A Google user with no existing mapping cannot enroll yet; that's expected.

## 6. Open enrollment gradually

Only when closed smoke and real accounts pass. Keep a separate external closed plan for emergency pause. This operation intentionally changes live admission settings.

```powershell
$closedPlan = "$HOME\dsaverse-public-closed-plan.json"
Copy-Item -LiteralPath $plan -Destination $closedPlan
$p.signupOpen = $true
$p | ConvertTo-Json | Set-Content -LiteralPath $plan -Encoding ascii
node scripts/public-auth/plan.mjs render "$plan" --confirm-render-only
$cfg = (node scripts/public-auth/plan.mjs path "$plan").Trim()
pnpm.cmd --dir apps/api exec wrangler deploy --dry-run --config "$cfg"
pnpm.cmd --dir apps/api exec wrangler deploy --config "$cfg"
node scripts/public-auth/smoke.mjs "$plan" --confirm-public-read-only
```

A new eligible GitHub account can now enroll without being added to the allowlist. Test one new GitHub and, if configured, one new Google account; both must see empty independent progress and should not see another learner's draft. Review quotas before increasing limits. To pause, redeploy the reviewed closed config for this same release, with existing provider credentials and migration retained. Do not roll back the database. Do not deploy an older GitHub-only binary as a routine pause: Google-only accounts could no longer sign in until the public-auth release is restored. The existing pilot allowlist is not used in public mode. New account limits do not delete or disable existing accounts.

## Official references

- GitHub OAuth: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- Google OpenID Connect: https://developers.google.com/identity/openid-connect/openid-connect
- Google OAuth web server: https://developers.google.com/identity/protocols/oauth2/web-server
- Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/
