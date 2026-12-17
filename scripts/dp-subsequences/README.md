# DSAverse Milestone 42 — Dynamic Programming Part 3 (Subsequences DP)

Requires Milestone 41 installed. Stop the dev server, commit or back up project files, and extract the ZIP into the existing DSAverse root. PowerShell:

```powershell
node scripts/dp-subsequences/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds eleven practice-ready lessons, increasing 449 to 460 total problems (459 source-linked). DP now covers 24/58 source files, with 1D, 2D/3D & grids and subsequences groups complete. Graphs remains complete (58/58). 18 of 20 modules are fully covered. Remaining: 34 DP and 15 Advanced Strings problems.

## New lessons

| Source file | Lesson |
|---|---|
| 14_SubsetSumProblem.cpp | Subset sum |
| 15_PartitionEqualSubsetSum.cpp | Partition equal subset sum |
| 16_MinimumSumPartition.cpp | Minimum subset sum difference |
| 17_CountsSubsetswWthSumK.cpp | Count subsets with sum K |
| 18_CountPartitionsWithGivenDifference.cpp | Count partitions with given difference |
| 19_TargetSum.cpp | Target sum |
| 20_01Knapsack.cpp | 0/1 knapsack |
| 21_CoinChange.cpp | Coin change — minimum coins |
| 22_CoinChange2.cpp | Coin change II — combinations |
| 23_UnboundedKnapsack.cpp | Unbounded knapsack |
| 24_RodCuttingProblem.cpp | Rod cutting |

All eleven files from DhavalPanchal252/DSA-CPP/19_DP/3_DP_Subsequences were inspected. Exact Git blob hashes and original paths appear in source-map.json; all-dp-source-map.json retains the complete 58-file DP inventory. Original repository sources are unchanged. Every lesson has a precise statement, input/output format, constraints, three public samples and explanations, hints, three approaches with state/recurrence and time/space complexity, dry run, mistakes, prerequisites, compilable starter and original portable C++20 reference.

## Curriculum decisions

- Subset reachability and counting accept nonnegative elements, zeros, repeated values at distinct indices, and the empty input/subset. Bound total and target by 20,000 and n by 200. Boolean decisions print YES/NO.
- Counting variants (count subsets, count partitions, target sum, coin change II) explicitly use modulo 1,000,000,007 instead of potentially overflowing the source int counts. dp[0]=1 on the empty prefix ensures zero-valued indices correctly double counts. No early termination at target zero for counting.
- Equal partition uses parity and reachability at total/2. Minimum difference scans only reachable sums through total/2. Given difference counts labeled complementary assignments, using sum(A)−sum(B)=k with k≥0; no division by two for k=0. Target sum supports negative targets and distinguishes +0/−0. Both check feasibility before calculating the required subset sum.
- 0/1 and unbounded knapsack input: n W, then weights, then values. Positive weights and signed values are supported, empty selection is allowed, and the bag need not be filled exactly. Use 64-bit value totals. Descending capacity loops select a 0/1 item at most once; ascending loops allow reuse.
- Coin change uses distinct positive denominations and requires an exact target amount. Minimum coins prints −1 for an unreachable amount; k+1 is a safe sentinel. Combinations count unordered multisets, not permutations; process denomination types outside the amount loop. Empty target is valid.
- Rod cutting must use the entire rod. Signed prices are permitted, including all negatives, so a zero-initialized positive-length state must not permit discarding material. It is exact-fill rather than at-most-capacity knapsack. Uses 64-bit revenue, length-first bottom-up DP.
- Time bounds reflect pseudopolynomial state counts; auxiliary-space complexity excludes input. Iterative solutions avoid recursion depth limits. Extra fixtures are developer tests, not hidden judge cases.

## DP curriculum inventory

| Group | Ready / original source files |
|---|---:|
| 1D | 6/6 |
| 2D/3D & grids | 7/7 |
| Subsequences | 11/11 |
| Strings | 0/11 |
| Stocks | 0/7 |
| LIS | 0/8 |
| MCM/partition | 0/6 |
| Squares | 0/2 |
| Total | 24/58 |

Next: DP Part 4 — Strings (11 lessons).

## Installation behavior

Validates exact eleven distinct lesson IDs and source paths, Milestone 41 marker, duplicate IDs/source mappings and central prior count anchors. Appends to apps/web/src/arena/problems.ts and adjusts scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Creates a timestamped sibling backup before writes and rolls back if writing fails; repeat installation is a no-op. No changes to prior lesson content, UI, account state, progress or dependencies.

## Developer verification

Optional native C++20 test command (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-subsequences/native-check.mjs
```

33 public samples plus 1,745 deterministic extra fixtures (1,778 total). Includes exhaustive small arrays over {0,1,2}, target-impossible cases, signed targets, labeled equal partitions, duplicate values, empty inputs, zero-valued subsets, 0/1 vs unbounded choices, impossible coin targets, exact-fill signed-price cases, and maximum-bound cases including 200 zero elements, capacity/amount 20,000, 200 items, 100 denominations, and 2,000 rod prices. Python uses enumeration, sparse exact state counts, breadth-first shortest paths and separate weight/length recurrences; JS uses BigInt and independent full-row oracles. 

All 78 reconstructed curriculum, ingestion, content and roadmap regression tests passed. Verified exact eleven subsequence links, previous thirteen DP lessons, previous 58 Graphs lessons, complete DP manifest, prior registry byte prefix, repeat-install hashes and missing-predecessor rejection without target changes. All eleven starters passed strict C++20 syntax checks, all eleven reference solutions compiled with -Wall -Wextra -Werror -pedantic-errors, and all 1,778 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
