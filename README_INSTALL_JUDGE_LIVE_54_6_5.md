# DSAverse 54.6.5 — Live Judge Integration & Verification
Incremental update requiring installed 54.7.1. This does NOT activate real judging.

Stop dev servers, extract, and copy the extracted scripts/judge-live folder into D:\DSAverse\scripts. From PowerShell:

    cd D:\DSAverse
    node scripts/judge-live/install.mjs --check
    node scripts/judge-live/install.mjs
    pnpm.cmd build
    pnpm.cmd lint
    pnpm.cmd dev

See installed README_MILESTONE_54_6_5.md for optional local simulation and the mandatory dedicated Linux + Docker + gVisor live verifier. No new migration/dependencies. Keep judge disabled until real isolation checks pass. No direct GitHub change.
