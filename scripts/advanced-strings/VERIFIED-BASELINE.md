# Verified repository baseline — 17 December 2026

This is the curriculum-only Advanced Strings package in the same incremental installer format as Milestone 47 (Square DP). It requires no account, backend, database, preceding audit patch, or production-foundation patch. The lesson data, fixtures, source mappings, and guarded installer are retained from the previously authored corrected Advanced Strings curriculum.

## Actual repository verification

- DSA-CPP source commit: `009e6e3b07aae942da0d1e125a3a70ccf652648f` (main).
- DSAverse installation baseline: `0029385f7c5b6981a0610ab6becacc65f9108319` (master).
- All 15 Advanced Strings source paths and blob SHAs match the live DSA-CPP directory and the source contents retrieved at that commit.
- The entire 508-file numbered curriculum path/hash inventory in all-source-map.json matches the current GitHub tree.
- The baseline registry blob is `501c7c35ef1b0123b6ce6e9e344dc9cff1561780`; the real catalog blob is `acc148bc0e41b6085a1e143aab9b0d99b2c6553b`.
- Exact previous registry preserved as a byte prefix; the installer appends 15 problems and editorials.
- Successful first installation and no-op repeat on the verified baseline.
- Real catalog roadmap: 509/509 ready, 508/508 linked original C++ files across 20 modules; Advanced Strings: 15 ready, 0 source only.
- Focused regression (content, roadmap, compiler protocol and Advanced Strings): 16/16 Node tests passed, using Node 24.24.0.
- Independent fixture oracles: 2,796 examples and edge cases checked by the Advanced Strings tests.
- Native C++20 validation rerun using g++ 14.2.0: all 15 starters passed strict syntax checks, all 15 reference solutions compiled with strict warnings and **all 2,796 executions passed**.

## Run on your full local project

```powershell
node scripts/advanced-strings/install.mjs
node scripts/advanced-strings/verify-roadmap.mjs
node scripts/problem-content/coverage.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

The full legacy repository test inventory, dependency-aware lint/build and actual browser/WebAssembly runtime must still be checked locally. Public sample checks are not authoritative grading and the original source repository is not modified.
