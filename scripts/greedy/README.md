# DSAverse Milestone 29 — Greedy Algorithms

Requires Milestone 28 installed. Stop the dev server and commit or back up local changes. Extract this patch into the existing DSAverse project root, then run in PowerShell:

```powershell
node scripts/greedy/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/greedy. Adds 15 lessons (314 → 329 practice problems, 328 source-linked); completes 15 of 20 curriculum modules. Next: Binary Trees (35 source files, suitable for multiple milestones).

## Included source-linked lessons

1. Assign cookies — maximize satisfied requests
2. Fractional knapsack
3. Lemonade change
4. Valid parentheses with wildcard
5. Maximum meetings in one room
6. Jump game — reachability
7. Jump game II — minimum jumps
8. Minimum railway platforms
9. Job sequencing with deadlines
10. Minimum candy allocation
11. Shortest job first — floor average wait
12. Page faults under LRU replacement
13. Insert and merge an interval
14. Merge overlapping closed intervals
15. Minimum removals for non-overlapping intervals

All 15 original files in the user's DhavalPanchal252/DSA-CPP repository, folder 15_Greedy, were inspected. Exact paths and Git blob hashes (including original spelling of filenames) are recorded in source-map.json. The C++20 solutions and explanations are independently written for arena contracts. No upstream repository changes.

## Decisions and robust edge handling

- Fractional knapsack takes integer values/positive weights within stated bounds. The ordering comparator uses 64-bit exact ratio cross multiplication, not integer truncation or floating point. The optimal value is rounded half up to exactly six decimal places using scaled integer arithmetic, avoiding cross-runtime floating-point ambiguity. The stated constraints keep all intermediate computations within signed 64-bit limits.
- Wildcard parentheses uses lower/upper possible unmatched-opening counts; empty lines are valid. Lemonade change preserves smaller bills and does not reorder customers.
- Maximum meetings uses the source's strict start > last finish rule, tie-break by original index, and sorted 1-based output. Minimum platforms uses inclusive occupancy (arrival at another train's departure requires another platform). Insert and Merge use closed intervals including touching endpoints. Non-overlapping intervals instead permits start = previous end, with strictly positive durations. These different semantics are explicit.
- Jump game II reports -1 for unreachable targets, and both jump games bound positions by the last index. Singleton arrays need zero jumps.
- Job sequencing uses a path-compressed predecessor structure instead of linear backwards slot search. Deadlines are clamped to n, and profit is accumulated in 64 bits. Nonnegative zero-profit jobs may be scheduled to maximize count among equal-profit schedules; deadline zero cannot be scheduled.
- Candy allocation handles empty arrays and uses 64-bit total. Shortest-job-first explicitly assumes all jobs arrive at time zero and reports the integer floor average, matching the source's convention. Empty jobs give zero and accumulation/result are widened to 64 bits.
- LRU simulation refreshes on hits, uses a standard vector instead of a nonstandard variable-length array, and counts every reference as a fault for capacity zero. LRU is not a claim of optimal offline cache replacement.
- Output uses canonical YES/NO, EMPTY for empty lists, and [start,end] pairs for interval unions. The exact-output arena does not enforce algorithm or complexity. Additional fixtures are developer tests, not hidden online-judge cases. No UI, progress/account state, dependencies, or paid services are modified.

## Installer

Validates predecessor marker, content manifest and source map, duplicate IDs/source paths and all prior test count anchors. Appends to apps/web/src/arena/problems.ts; updates central exact counts in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Each target is backed up in a sibling timestamped directory and restored if writing fails. Reinstall is a no-op.

## Developer checks

Optional native verification requires a compatible C++20 compiler, e.g. g++ on PATH (or set $env:CXX):

```powershell
node scripts/greedy/native-check.mjs
```

45 public samples plus 3,042 deterministic extra fixtures. They include exhaustive small wildcard and bill sequences, jump-array reachability/minimum distances, exact tiny fractional optima, independent matching and scheduling subsets, all-zero and empty inputs, endpoint ties and signed extremes, and 100,000-element stress cases for wide profit, candy, waiting-time and scaled knapsack totals.

The Node tests cross-check outputs using independent bipartite matching, rational extreme-point enumeration, set-state transitions, exhaustive compatible subsets, breadth-first search, pairwise waiting-time contributions, last-access timestamps, and overlap-graph connected components. The native test checks every starter with strict C++20 syntax flags and compiles each reference with warnings as errors.

All 52 reconstructed curriculum, content, ingestion, and roadmap tests passed. All previous problems.ts bytes remain intact as a prefix. Repeat installation preserved all three target hashes. Invalid predecessor is rejected before editing.

Limitations: full local Windows checkout, lint, Vite build, account UI and browser/WebAssembly compiler runtime were not verified here. Run the local commands above.
