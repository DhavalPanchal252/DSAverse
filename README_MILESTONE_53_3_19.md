# DSAverse 53.3.19 — Sorting

Incremental update for Milestone 53.3.18 (Recursion & Backtracking). Uses the unchanged pinned DSA-CPP source files. Routes, UI, Arena reference implementations, database, credentials and saved user progress are unchanged.

## Install on Windows

Save the ZIP in Downloads, stop the dev server with Ctrl+C and run:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Sorting_Approach_Review_Milestone_53_3_19.zip" -DestinationPath . -Force
node scripts/sorting-approaches/install.mjs --check
node scripts/sorting-approaches/install.mjs
if ($LASTEXITCODE -eq 0) { pnpm dev }
```

The guarded installer checks hashes, accepts Windows line endings, refuses unexpected local edits, backs up replaced files in a dated sibling directory and runs 11 targeted tests. It restores changed files if testing fails; reinstallation is a no-op. No new dependency, migration, secret or C++ compiler is needed to install. The project recommends Node 22.19.0 or newer.

## Coverage

| Review | Count |
|---|---:|
| Sorting lessons | 8 / 8 |
| Selectable original approaches | 8 |
| Distinct detected functions (including helpers) | 10 |
| Cumulative reviewed lessons | 437 / 509 (85.9%) |
| Cumulative original approach selections | 749 |
| Remaining lessons to review | 72 |

Each review explains the idea, steps, correctness assumptions, source-specific time and auxiliary space, stability and practical caveats. Time describes the actual implementation, not just its algorithm name. Stack depth is described without assuming compiler tail-call optimization. Original code is not rewritten. The independent Practice reference is a complete judge-compatible program, not a separately generated implementation of every theoretical approach.

| Lesson | Highlights |
|---|---|
| [Bubble Sort](http://localhost:5173/problem/bubble-sort?tab=solution) | Stable; early exit is linear on sorted input. Extra diagnostic output in original makes reference the default. |
| [Selection Sort](http://localhost:5173/problem/selection-sort?tab=solution) | Exactly n(n−1)/2 comparisons; unstable; exchanges even on self-swaps. |
| [Insertion Sort](http://localhost:5173/problem/insertion-sort?tab=solution) | Stable adjacent swaps versus shifting reference; Θ(n+I) for I inversions. |
| [Merge Sort](http://localhost:5173/problem/sorting-merge?tab=solution) | Stable inclusive ranges with a fresh vector per merge versus the reusable buffer; O(n) peak auxiliary buffer, not cumulative O(n log n). |
| [Quick Sort](http://localhost:5173/problem/sorting-quick?tab=solution) | Original first-pivot two-way partition can degrade to Θ(n²) and Θ(n) stack. Independent three-way reference groups equal values and bounds stack via smaller-side recursion. |
| [Recursive Bubble Sort](http://localhost:5173/problem/sorting-recursive-bubble?tab=solution) | Original sets ISswap on every loop iteration, so Θ(n²) even when sorted. Corrected reference remains separate and first. |
| [Recursive Insertion Sort](http://localhost:5173/problem/sorting-recursive-insertion?tab=solution) | Θ(n+I) time and Θ(n) unoptimized stack; stable adjacent swaps. |
| [Recursive Selection Sort](http://localhost:5173/problem/sorting-recursive-selection?tab=solution) | Unconditional exchange, fixed quadratic comparison count and linear unoptimized stack. |

All eight original drivers use GNU-style variable-length arrays. Those drivers are not strict ISO C++; the original excerpts use standard C++ and the practice references use vectors. The original excerpt's helper functions are separate selectable ranges, so a copied excerpt may need included helpers and headers.

## Optional local checks

```powershell
node --test scripts/sorting-approaches/sorting-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

These optional native GCC checks exercise the formatted practice programs and exact original functions:

```powershell
node scripts/sorting-approaches/native-reference-check.mjs
node scripts/sorting-approaches/native-original-check.mjs
```

The native tests are deterministic samples and edge cases, not formal proofs. Guest Arena's previously reported foundation test is outside this change; the milestone does not alter Arena internals. Windows itself is not available for testing.

## Verification completed

- 157 active regression tests passed, including the complete pinned source integrity check and the new approach tests. The separate production foundation suite has 6 passes and the same existing guest Arena source assertion failure.
- All 8 formatted practice solutions compiled under strict C++20 with warnings treated as errors; 1,184 output cases passed (24 published samples, 1,160 additional cases).
- All 8 original full files passed GNU++17 syntax checks; strict C++20 correctly rejected their nonstandard variable-length array drivers. Isolated exact function and helper excerpts compiled in strict C++20 and passed 3841 deterministic cases, including partition invariants, debug flags and subrange preservation.
- TypeScript and production Vite build passed; 3 existing lint warnings, no lint errors. The existing large-bundle warning remains.
- Browser checks verified all 8 original selections, exact GitHub ranges, required helper/full-file selection, reference and Editorial navigation, code wrapping, and no horizontal page overflow at 1440 px (dark) and 375 px (light). This uses mocked guest/health API responses, not a live cloud session.
- Installer verified on Linux with Node 24.24.0 and 22.17.1: preflight, backup and exact files, rejected edits and modified payload, rollback on controlled test failure, CRLF acceptance, repeated install.
