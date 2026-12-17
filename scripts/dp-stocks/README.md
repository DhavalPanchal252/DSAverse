# DSAverse Milestone 44 — Dynamic Programming Part 5 (Stocks)

Requires Milestone 43 installed. Stop the dev server, commit or back up the project, and extract into the existing DSAverse root. PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Dynamic_Programming_Part_5_Milestone_44.zip" -DestinationPath D:\DSAverse -Force
node scripts/dp-stocks/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds seven lessons, increasing 471 to 478 total problems (477 source-linked). DP now covers 42/58 original source files, including completed 1D, grid, subsequence, strings, and stock groups. Graphs stays complete (58/58). 18 of 20 modules are complete. Remaining: 16 DP and 15 Advanced Strings problems.

## New lessons

These are offline algorithm exercises on fixed synthetic integer sequences, not real market data, investment guidance or a trading system.

| Original source | Lesson |
|---|---|
| 36_BestTimetoBuyandSellStock.cpp | Single completed pair |
| 37_BestTimetoBuyandSellStock2.cpp | Unlimited completed pairs |
| 38_BestTimetoBuyandSellStock3.cpp | Two pairs: free/open and capacity state |
| 39_BestTimetoBuyandSellStock3Method2.cpp | Two pairs: four-action state |
| 40_BestTimetoBuyandSellStock4.cpp | At most K completed pairs |
| 41_BestTimeToBuyAndSellStockWithCooldown.cpp | One-index gap after closing |
| 42_BestTimetoBuyAndSellStockWithTransactionFee.cpp | Fixed penalty per completed pair |

All seven files under DhavalPanchal252/DSA-CPP/19_DP/5_DP_Stocks were inspected. source-map.json includes exact paths and Git blob hashes; all-dp-source-map.json includes all 58 original DP sources. Original files are not changed. Each lesson contains a precise contract, constraints, three public samples with explanations, hints, three or more approaches, complexity, dry run, mistakes, prerequisites, compilable C++20 starter and reference solution.

## Curriculum decisions

- Use the conventional source titles while defining the mathematical objective as selecting chronologically disjoint ordered index pairs (b,s), b<s, from a fixed sequence; pair score p[s]−p[b]. No external data or connections. Output the maximum completed-pair score only; selecting no pairs is always possible.
- Sequences have up to 100,000 values in [0,10^9]. Empty and one-element inputs return zero. Accumulate scores with signed 64-bit arithmetic. A safe remote negative sentinel represents an unreachable open terminal state, enforcing completed pairs. No legitimate score can approach that sentinel within the stated bounds. 
- One pair uses a prefix minimum and maximum score. Unlimited pairs use rolling free/open state; positive adjacent increments provide an alternative only when there are no additional restrictions.
- The two original Stock III files intentionally teach separate state representations for the same objective: free/open and remaining capacity, then flattened action parity. Capacity decreases on pair completion; even action indices are free and odd are open. Both lessons have distinct problem IDs and exact source links.
- General K-pair algorithm uses 2k+1 states and a terminal boundary. The nonbinding case k≥floor(n/2) uses the unlimited-pair calculation without allocating a huge table. Otherwise require n·k≤5,000,000. 
- Cooldown requires an intervening index after closing a pair, implemented via the free state two indices ahead. The fee problem deducts a fixed penalty once (at the opening transition); no penalty is charged for no completed pairs.
- Iterative reference solutions use rolling layers, no recursion depth risk. Developer fixtures are not hidden judge cases.

## DP curriculum inventory

| Group | Ready / original source files |
|---|---:|
| 1D | 6/6 |
| 2D/3D & grids | 7/7 |
| Subsequences | 11/11 |
| Strings | 11/11 |
| Stocks | 7/7 |
| LIS | 0/8 |
| MCM/partition | 0/6 |
| Squares | 0/2 |
| Total | 42/58 |

Next: DP Part 6 — LIS (8 lessons).

## Installer behavior

Checks seven unique IDs and source paths, Milestone 43 marker, duplicate IDs/mappings, and previous count anchors. Appends content to apps/web/src/arena/problems.ts and updates scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Creates a timestamped sibling backup and rolls back on write error. Reinstallation is a no-op. Previous lessons, UI, dependencies, account data and progress are untouched.

## Developer verification

Optional native compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-stocks/native-check.mjs
```

21 public samples plus 2,188 deterministic extra fixtures (2,209 total). Covers exhaustive short sequences over {0,1,2}, random fixed arrays, k=0, nonbinding and binding limits, zero values, equal values, increasing/decreasing sequences, inter-index gaps, zero/high penalties, empty input and 100,000-element stress cases (including score values beyond 32-bit). Python uses direct completed-pair interval enumeration and forward states. JS independently enumerates legal action sequences for small cases and uses prefix-pair-count rows, completed-score/start credits, or closed-form adjacent-rise sums for large cases. Checks equivalence of both two-pair approaches.

All 82 reconstructed curriculum, ingestion, content and roadmap regression tests passed. Verified seven new source links, previous 35 DP links, all 58 Graphs links, complete DP manifest, unchanged prior registry bytes, repeat-install hashes, and missing-predecessor rejection without target modifications. All seven starters passed strict C++20 syntax checks, all seven references compiled with -Wall -Wextra -Werror -pedantic-errors, and all 2,209 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
