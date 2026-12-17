# DSAverse Milestone 45 — Dynamic Programming Part 6 (LIS)

Requires Milestone 44 installed. Stop the dev server, commit or back up the project, and extract into the existing root. PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Dynamic_Programming_Part_6_Milestone_45.zip" -DestinationPath D:\DSAverse -Force
node scripts/dp-lis/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds eight practice-ready lessons, increasing 478 to 486 total problems (485 source-linked). DP has 50/58 original source files covered. 18 of 20 modules are fully covered; Graphs remains complete (58/58). Remaining: 8 DP and 15 Advanced Strings problems.

## Added lessons

| Original source | Lesson |
|---|---|
| 43_LongestIncreasingSubsequence.cpp | LIS pick/skip DP |
| 44_LongestIncreasingSubsequenceMethod2.cpp | LIS ending-index DP |
| 45_LongestIncreasingSubsequenceMethod3.cpp | LIS binary-search optimization |
| 46_PrintLIS.cpp | Print LIS |
| 47_LargestDivisibleSubset.cpp | Largest divisible subset |
| 48_LongestStringChain.cpp | Longest string chain |
| 49_LongestBitonicSubsequence.cpp | Longest bitonic subsequence |
| 50_NumberOfLongestIncreasingSubsequence.cpp | Number of LIS |

All eight files under DhavalPanchal252/DSA-CPP/19_DP/6_DP_LIS were inspected. source-map.json records exact source paths and Git blob hashes; all-dp-source-map.json preserves the full 58-file DP inventory. Original source files are unchanged. Each lesson includes exact input/output contract, constraints, three public examples with explanations, hints, at least three approaches with complexity, dry run, mistakes, prerequisites, a compilable starter and portable C++20 reference.

## Curriculum decisions

- The three LIS length exercises cover the identical strictly increasing objective with different state/algorithm representations: suffix pick/skip with previous-index shift, ending-index DP, and binary-search minimum tails. Preserve input order; equal values cannot extend an LIS. Quadratic exercises support n≤2,000. The O(n log n) tails method supports n≤100,000. Tails are length witnesses, not necessarily a valid reconstructed chain.
- Empty numeric arrays have length zero. The LIS-print and largest-divisible-subset tasks use explicit canonical reconstruction: choose the earliest maximum-length endpoint and then the earliest predecessor with optimal length exactly one smaller. This follows the source strict-update parent implementation. Other optimal sequences can exist; the required tie policy enables deterministic exact-output grading. Print EMPTY for an empty answer.
- Largest divisible subset uses distinct positive integers, ascending sorting and divisibility instead of a strict-value predicate. Adjacent divisibility implies all-pairs divisibility by transitivity.
- Longest string chain accepts up to 1,000 nonempty lowercase words, each of length ≤32. Sorting by length topologically orders predecessor edges. Duplicates cannot extend chains because a valid edge requires exactly one added letter. The empty word list returns zero.
- Bitonic subsequences must increase strictly and then decrease strictly, with at least one edge on each side of a true peak; purely monotonic inputs yield zero. Combine increasing-ending and decreasing-starting lengths minus one for the double-counted peak.
- Count LIS by distinct index sequences, not distinct value sequences. For endpoint transitions, copy counts on a strictly better length and add counts on ties. Count modulo 1,000,000,007, which safely handles the large counts that may overflow source integer types. An empty array has count zero.
- Complexity counts refer to auxiliary storage beyond input. Developer fixtures are not hidden judge cases.

## DP curriculum inventory

| Group | Ready / original source files |
|---|---:|
| 1D | 6/6 |
| 2D/3D & grids | 7/7 |
| Subsequences | 11/11 |
| Strings | 11/11 |
| Stocks | 7/7 |
| LIS | 8/8 |
| MCM/partition | 0/6 |
| Squares | 0/2 |
| Total | 50/58 |

Next: DP Part 7 — MCM and Partition DP (6 lessons).

## Installer behavior

Checks eight unique IDs/source paths, Milestone 44 marker, duplicate IDs/mappings and prior count anchors. Appends to apps/web/src/arena/problems.ts and updates scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Timestamped sibling backup is created before writes and restored if writing fails. Repeat installation is a no-op. Previous lessons, UI, dependencies, account data and progress are untouched.

## Developer verification

Optional native compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-lis/native-check.mjs
```

24 public examples plus 1,596 deterministic extra fixtures (1,620 total). Includes exhaustive small arrays over {-1,0,1}, random signed arrays, repeated values, empty arrays/lists, decreasing and increasing arrays, canonical ties, divisible chains, unsorted word chains and duplicate words, genuine peaks, large modulo counts, max-length 2,000 quadratic arrays, 1,000-word inputs and 100,000-element binary-search fixtures. Python independently enumerates small index subsets, uses coordinate-compressed exact Fenwick length/count states, backward scans for reconstruction, deletion-key word chain, and directional peak lengths. JS independently enumerates small choices, uses binary-search ending lengths or Fenwick maxima, backward reconstruction, pairwise predecessor tests and exact BigInt suffix-start counts.

All 84 reconstructed curriculum, ingestion, content and roadmap regression tests passed. Verified exact eight source links, previous 42 DP mappings, all 58 Graphs links, full DP inventory, previous registry byte prefix, repeat-install hashes and missing-predecessor rejection without target changes. All eight starters passed strict C++20 syntax checks; all eight references compiled with -Wall -Wextra -Werror -pedantic-errors; all 1,620 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
