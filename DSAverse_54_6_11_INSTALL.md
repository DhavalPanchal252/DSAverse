# DSAverse Milestone 54.6.11 — Production Staging & Launch Readiness

Prerequisite: Milestone 54.6.10 R1 (Automated Judge Maintenance and Disaster Recovery), GitHub baseline c8cd3096d2537f213631b7a14c43ec8da950eb1b.

This incremental ZIP contains a guarded installer, not a replacement repo. It does NOT modify the GitHub remote, provision a VM, deploy a Worker, apply remote migrations, enable judge/admissions, or move local student data. It preserves existing frontend UI/state storage, local .dev.vars and local Wrangler configuration. The installer updates 3 existing API files and adds 12 staging files. It verifies prerequisite hashes and expected destination hashes before touching source. Existing modified files are backed up in a uniquely named folder alongside the repository. If regression tests fail it attempts to restore all modified sources. You must still keep a separate data backup.

## Windows installation

Stop running dev servers using Ctrl+C. From PowerShell:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Production_Staging_Launch_Readiness_Milestone_54_6_11.zip" -DestinationPath . -Force
node scripts/judge-staging/install.mjs --check
node scripts/judge-staging/install.mjs
pnpm.cmd build
pnpm.cmd lint
node scripts/judge-staging/asset-smoke.mjs
pnpm.cmd dev
```

**No new migration.** Check the local app at http://localhost:5173 and keep existing local settings. Expected local judge remains disabled unless you previously enabled it. If the preflight fails, do not force-overwrite local files. Keep the changes and compare the named prerequisite file with the baseline. Node >=22.19.0. Review git status and diff, then commit the milestone. You can read scripts/judge-staging/guide.md after installation. Staging is a distinct future manual process. Do not run remote commands until you have the actual staging resource identifiers and have reviewed costs/ownership.

## Verified before packaging

- GitHub baseline checked at the above commit and compared critical prior-milestone source hashes with the local baseline.
- Clean prior-milestone installation: **402/402 regression tests passed** on Linux/Node 24.24.0, including learning, workspace/state, judge/receipt/account privacy, maintenance/archive, capacity and the 10 new staging tests. Separate bundled Worker test: **10/10 passed** (local esbuild + synthetic SQLite/HTTP).
- API TypeScript check passed. Production web build and release performance audit passed (initial JS gzip 153,591 bytes / 184,320 limit; CSS gzip 22,882 bytes / 40,960 limit). Existing lint warning (Workspace.tsx React Fast Refresh) remains; zero lint errors. Prior large lazy chunk warnings remain.
- Actual production dist staged successfully: 661 public files, total 115,300,812 bytes, each within 25 MiB; two larger compiler binaries rebuilt exactly: clang.wasm 42,553,880 bytes (11 chunks); sysroot.tar 28,620,800 bytes (7 chunks). Original dist unchanged, including a legitimately empty public lesson-source file. Per-chunk tamper/missing checks passed.
- Actual local Chromium with the staged asset tree and bundled Worker: Array Sum C++ compiled and all 3 sample cases passed; Arena code retained when navigating to Roadmap and back. This was an offline local fixture, not Cloudflare.
- Already-installed check passed; guarded baseline rejection for an altered source file preserved the edit and created no replacement source.

Not verified: native Windows execution of this installer, live Cloudflare staging routing/authentication/cost, dedicated Linux VM Docker/gVisor isolation, real private verdicts or actual classroom load capacity. The existing synthetic 300/500-student admission regression does not establish live capacity. The staging configuration intentionally stays in pilot mode, and repair/archive mutations are disabled. Staging API access restricted to approved GitHub account IDs (public frontend assets are not access-controlled). All real staging deployment and launch decisions remain separate manual steps.

## Next

Review the detailed guide, decide the staging origin and VM, set up separate resources, run real host verification, closed/drain/test staging checks and the launch go/no-go checklist.
