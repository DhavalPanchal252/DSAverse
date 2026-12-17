# DSAverse Milestone 40 — Dynamic Programming Part 1 (1D DP)

Requires Milestone 39 installed. Stop the dev server, commit or back up the project, and extract the ZIP into the existing DSAverse root. PowerShell:

```powershell
node scripts/dp-1d/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds six practice-ready lessons: 436 → 442 total problems (441 source-linked). DP now has 6/58 source files covered; its 1D folder is complete. Graphs stays complete (58/58). 18 of 20 modules are fully covered. Remaining: 52 DP and 15 Advanced Strings problems.

## Added lessons

1. Fibonacci number — DP foundations
2. Climbing stairs
3. Frog jump — minimum energy
4. Frog jump with K steps
5. Maximum sum of non-adjacent elements
6. House Robber II — circular non-adjacent sum

All six files from DhavalPanchal252/DSA-CPP/19_DP/1_DP_1D were inspected. Exact paths and Git blob hashes are in source-map.json; all-dp-source-map.json inventories all 58 original DP source files (including the other folders). Original repository files remain unchanged. Each lesson has precise input/output contract and constraints, state/transition explanation, three samples, hints, at least three approaches, complexity comparisons, dry run, common mistakes, compilable starter and portable C++20 reference.

## DP learning decisions

- Use top-down to mean memoized recursion; bottom-up to mean iteratively tabulated states. In Fibonacci the original comments reverse those and the unused table example writes dp[n] instead of dp[i] without proper bases. Corrected in the editorial explanation. Both Fibonacci and climbing stairs compare plain recursion, memoization, tabulation and rolling optimization. The reference uses O(1) rolling memory.
- Fibonacci is exact F(0)=0 and F(1)=1, input 0≤n≤92; climbing stairs uses ways(0)=ways(1)=1, input 0≤n≤91, exact signed 64-bit counts. Their upper bounds avoid overflow, not modulo reduction.
- Frog jumps use signed heights in [-10^9,10^9], n≤100,000, starts at stone 0. Each jump costs the absolute difference of heights; frog jump permits forward 1 or 2, k-jump permits up to k. Preserve source input ordering n, heights, then k. Bound n·min(n,k)≤10^7 and scan only legal predecessors. Use 64-bit cost and subtraction; a one-stone sequence needs zero energy.
- Selection problems allow signed values, n=0 and the empty selection. Therefore the result is never negative. This explicitly extends the original positive/nonempty convention and prevents incorrect base behavior for negative input. For the circular case, n=1 is special; for n≥2 split into two linear intervals, each excluding a different endpoint. Exact output is the optimal sum only.
- Complexity notes exclude input array storage when referring to auxiliary space. For large inputs, iterative references avoid recursion-depth issues.
- Output judging checks the requested values, not a specific algorithm. Additional developer fixtures are not hidden judge cases.

## DP curriculum inventory

| Group | Source files |
|---|---:|
| 1D DP | 6 |
| 2D/3D & grids | 7 |
| Subsequences | 11 |
| Strings | 11 |
| Stocks | 7 |
| LIS | 8 |
| MCM/partition | 6 |
| Squares | 2 |
| Total | 58 |

Next: DP Part 2 — 2D/3D & Grids.

## Installer behavior

Validates the six unique lesson IDs/source paths, Milestone 39 marker, duplicate IDs/mappings and central previous count anchors. Appends content to apps/web/src/arena/problems.ts and adjusts scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. A timestamped sibling backup is created before writes and restored if writes fail; repeat installation is a no-op. Previous lessons, UI, dependencies, account and progress state are untouched.

## Developer verification

Optional C++20 compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-1d/native-check.mjs
```

18 public samples plus 3,265 deterministic extra fixtures. Covers every supported Fibonacci and stair index, exhaustive small signed arrays and frog-height cases, varied k including k>n, randomized arrays, negative-only/empty/circular boundary cases, long 100,000-element stress arrays and costs/sums beyond 32-bit. Python expected results use fast doubling, exact binomial counts, path enumeration/forward relaxation and subset enumeration/two-state automata. JS independently checks BigInt table/binomial arithmetic, reverse-index shortest paths and inclusion/exclusion enumeration or prefix tables for large arrays.

All 74 reconstructed curriculum, ingestion, content and roadmap regression tests passed; exact six 1D source links, complete 58-file DP inventory, previous 58 Graphs mappings, previous registry byte prefix, repeat-install hashes and rejection of a missing predecessor without target modifications were verified.

Limitations: full local Windows checkout, pnpm lint/build, Vite browser/WebAssembly runtime and account UI not verified here. Run local commands above.

Native verification: all six starters passed strict C++20 syntax checking; all six reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 3,283 native executions passed.
