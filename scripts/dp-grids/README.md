# DSAverse Milestone 41 — Dynamic Programming Part 2 (2D/3D & Grid DP)

Requires Milestone 40 installed. Stop the dev server, commit or back up the project, and extract this ZIP into the existing DSAverse root. PowerShell:

```powershell
node scripts/dp-grids/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds seven practice-ready lessons: 442 → 449 total problems (448 source-linked). DP now has 13/58 source files covered; both 1D and 2D/3D & grid folders are complete. Graphs remains complete (58/58). 18 of 20 modules are fully covered. Remaining: 45 DP and 15 Advanced Strings problems.

## Added lessons

| Original file | Practice topic | Reference time | Auxiliary DP space |
|---|---|---|---|
| 7_NinjasTraining.cpp | Ninja's training | O(n) | O(1) |
| 8_UniquePath.cpp | Unique paths | O(rc) | O(c) |
| 9_UniquePaths2.cpp | Unique paths with obstacles | O(rc) | O(c) |
| 10_MinimumPathSum.cpp | Minimum path sum | O(rc) | O(c) |
| 11_Triangle.cpp | Triangle minimum path | O(n²) | O(n) |
| 12_MinimumFallingPathSum.cpp | Minimum falling path sum | O(n²) | O(n) |
| 13_CherryPickup2.cpp | Cherry pickup II | O(rc²) | O(c²) |

All seven files from DhavalPanchal252/DSA-CPP/19_DP/2_DP_2D_3D_Grids were inspected. Exact paths and Git blob hashes are in source-map.json; all-dp-source-map.json inventories all 58 original DP files. Original repository files are unchanged. Each lesson includes a precise input/output contract, constraints, three public samples with explanations, hints, three approaches with state/transition explanations and complexity, a dry run, common mistakes, prerequisites, a compilable C++20 starter and a portable reference solution.

## DP learning decisions

- Ninja training requires exactly one activity daily and disallows consecutive repeats. Supports signed scores and an empty schedule; negative totals are possible and do not permit skipping days. Three ending-activity states replace the source's four forbidden-activity states.
- Both unique-path lessons explicitly return the number of paths modulo 1,000,000,007. Original integer counts may overflow; the modulo contract supports grids up to 500×500. No obstacles in the first; the second has 0=open and 1=blocked. Blocked endpoints have zero legal paths. Small answers remain unchanged.
- Grid minimum path sum includes endpoints, permits only right/down, and handles rectangular grids, signed cell weights and large totals. Triangle accepts precisely n ragged rows and two valid downward moves. Falling paths permit any start/end columns and down-left/down/down-right.
- Cherry pickup II uses row and two column states. Both robots start at opposite top corners, move independently each row and reach the bottom. Count coincident cell rewards once, even with c=1. Supports signed rewards and grids up to 70×70; invalid column transitions are excluded.
- Weighted solutions use signed 64-bit arithmetic. Explicit boundary logic replaces finite invalid-state penalties, and iterative rolling DP avoids recursion depth issues. Auxiliary-space figures exclude input storage.
- Output judging checks the requested values, not a particular algorithm. Developer fixtures are not hidden judge cases.

## DP curriculum inventory

| Group | Ready / source files |
|---|---:|
| 1D DP | 6/6 |
| 2D/3D & grids | 7/7 |
| Subsequences | 0/11 |
| Strings | 0/11 |
| Stocks | 0/7 |
| LIS | 0/8 |
| MCM/partition | 0/6 |
| Squares | 0/2 |
| Total | 13/58 |

Next: DP Part 3 — Subsequences (11 lessons).

## Installer behavior

Validates seven unique lesson IDs/source paths, Milestone 40 marker, duplicate IDs/mappings and central previous count anchors. Appends content to apps/web/src/arena/problems.ts and adjusts scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Timestamped sibling backup is created before writes and restored if writes fail; repeat installation is a no-op. Previous lessons, UI, dependencies, account and progress state are untouched.

## Developer verification

Optional C++20 compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-grids/native-check.mjs
```

21 public samples and 1,599 deterministic extra fixtures (1,620 total). Covers every blocker layout in 3×3 and several smaller grids, empty and signed training sequences, single rows/columns, negative/positive weights, large path counts, randomized triangles and matrices, overlapping robots, 100,000 training days, 500×500 grids and 70×70 two-robot grids. Python expected values use brute-force training on small cases, binomial counts, forward relaxation, full tables and forward robot-state propagation. JS recomputes counts using BigInt and verifies weighted cases with reverse/suffix states, including recursive two-robot enumeration on small cases.

All 76 reconstructed curriculum, content, ingestion and roadmap regression tests passed. Verified exact seven grid links, previous six 1D links, all 58 Graphs links, complete 58-file DP manifest, previous registry byte prefix, repeat-install hashes and missing-predecessor rejection without target modification. All seven starters passed strict C++20 syntax checks; all seven reference programs compiled with -Wall -Wextra -Werror -pedantic-errors; 1,620 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, Vite browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
