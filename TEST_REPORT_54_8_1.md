# DSAverse 54.8.1 — tested release record

Baseline (verified from GitHub): f73db3969fbdab84240e7dff31a0f56d40e1da22 (54.6.12). Incremental source installer: 20 changes and 85 guarded prerequisite hashes. No remote repository, live worker, live database or user credentials were modified.

| Check | Result |
| --- | --- |
| Actual installer execution on the prior source snapshot | 419/419 tests passed, 0 failed, 0 skipped |
| Re-running installer preflight | Already installed; no changes |
| Unexpected local edit guard | Refused modified AccountPage source |
| Added public-auth test suite | 8 tests passed: strict deployment flags, additive migration, public vs closed admission, Google token signature and claims, state/nonce/PKCE checks, replay, explicit linking and conflicts, 500 concurrent enrollment attempts, scope and workspace separation, session cap |
| Worker TypeScript check | Passed |
| Wrangler deployment dry-run | Passed; no deployment |
| Local Worker + Miniflare D1 using Wrangler's final dry-run bundle | Passed: migration, separate signed-in account scopes, progress updates, secure provider redirects, linking start, logout, judge disabled |
| Production frontend build and performance audit | Passed; initial JS gzip 155,245 bytes (limit 184,320); CSS gzip 22,957 bytes (limit 40,960) |
| Frontend lint | No errors; pre-existing react(only-export-components) warning in Workspace.tsx |
| Actual Chromium browser with synthetic local accounts and rendered free assets | Both sign-in options, closed-enrollment message and connect controls; Google-scoped C++ compile 3/3 public samples; retained draft across navigation; separate GitHub scope |
| Local clean-commit deployment render | Distinct closed/open configs, identical free static assets, same browser-only restrictions |

Authentication callbacks were exercised with synthetic identity responses and real RSA test signatures. This is not a real GitHub or Google sign-in test with the user's OAuth app. Before opening enrollment, manually verify the actual production OAuth credentials, callback, linking and account isolation as described in the guide. No assertion is made that Cloudflare's live free request limits, Google policy review, or 300 concurrent live students have been validated. The enrollment cap is intentionally separate from infrastructure throughput.
