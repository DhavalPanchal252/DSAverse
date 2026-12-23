# Milestone 54.6.6 — Private Judge Coverage Expansion

This additive update follows the already-installed 54.6.7 classroom scalability milestone. Base: master commit 6f2748e0aac7220f1557d51456dc51e4f69dc774. It retains the original 36 enrolled contracts and adds 70, for 106 of the 509 catalog problems. The remaining 403 are not enrolled by this release. This does not automatically enable server judging.

## Scope

- 27 additional C++ fundamentals and pattern exercises, 18 STL lessons, 14 core string lessons, 8 recursion lessons and 3 recursive sorting exercises.
- Independent operator-only contract oracles and generated private cases, using deterministic edge shapes plus fresh random cases, with per-problem line-aware deduplication.
- Existing private suite format, version pinning, runner identity, bounded transport, redacted receipts, scheduling and classroom limits are unchanged. No schema migration or frontend change. No edits to notes, bookmarks, drafts, test cases, progress, accounts, history or local storage. Existing 36-problem releases remain valid; existing results are not regraded.
- Generation is checked against public samples and validates the new private release before it can be loaded. An existing directory is never overwritten. Real private test files are not in this package.

## Install on Windows

Stop your local development processes first. From PowerShell run:

```powershell
Set-Location D:\DSAverse
node scripts/judge-coverage/install.mjs --check
node scripts/judge-coverage/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

Run one command at a time and stop if a command fails. The installer checks baseline and payload hashes, backs up changed files, runs the existing regression suite plus coverage tests and rolls back its changes on a failed test. No migration is needed for this milestone. The existing 54.6.7 migration is still required if not previously applied.

## Operator-only private release rehearsal

Use a new absolute directory outside the checkout, preferably on the dedicated restricted Linux judge host. On Windows use a private user directory that you have verified is accessible only to authorized operators. This is only a release generation and validation rehearsal, not an activation, deployment or live sandbox test.

```powershell
Set-Location D:\DSAverse
$release = Join-Path $env:USERPROFILE "DSAverse-private-54.6.6"
node apps/judge/private-release-cli.mjs generate "$release"
node apps/judge/private-release-cli.mjs validate "$release"
```

If that path already exists, choose a fresh one. Keep the private directory and any credentials outside Git, web application bundles and public storage. Never paste generated tests into chat or logs. Operators must restrict directory/file access and preserve the currently running release. The CLI prints the registry pin, not case data. Do not modify configured judge settings or replace existing private files just to inspect this release.

Before switching the live environment: drain old queues using the existing operational procedure; validate the new pinned registry and matching private suite on the designated runner; confirm the Worker and runner are configured with the same intended release; test actual C++20 isolation, verdicts, cancellation, recovery and realistic load before enabling it for students. Keep the previous pinned release available for rollback.

## Limits and release gate

The existing 4–12 case count, 16 KiB input, 32 KiB expected output and registry/runner bounds are retained. A few public problem constraints are larger than the transport limit (e.g. 100,000-character string inputs). The suite tests representative in-budget inputs and does not prove correctness at every maximum input or discriminate all asymptotically inefficient solutions. Full-size oracle tests are not equivalent to private grading or runner stress tests. Coverage does not imply secure deployment. Live gVisor, remote D1, actual classroom throughput and operational data retention still require validation. The local synthetic API test never runs student code.
