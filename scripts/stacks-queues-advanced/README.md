# DSAverse Milestone 24 — Stacks & Queues Part 2

Requires Milestone 23 installed. Stop the dev server, commit local changes and extract into the existing DSAverse repository root.

```powershell
node scripts/stacks-queues-advanced/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/stack-queue. Adds 16 exercises (248 → 264 total, 263 source-linked), completing all 32 Stacks & Queues source files. 11 of the 20 curriculum modules are complete. Next: Bit Manipulation Part 1.

The installer appends lessons to `apps/web/src/arena/problems.ts` and updates expected counts in `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs`, preserving previous content and keys. It checks predecessor/schema markers, duplicate IDs and source paths, and count anchors before writing. It backs up all three files in a sibling `DSAverse-stacks-queues-advanced-backup-...` directory and rolls back if a write fails. Repeat install is a no-op. No compiler, UI, progress, note or bookmark changes; no new npm dependencies or paid services.

## Included lessons

17. Prefix to postfix
18. Next greater element (reference/query array)
19. Circular next greater element
20. Next smaller element
21. Number of greater suffix elements for queried indices
22. Trapping rainwater
23. Sum of subarray minimums
24. Asteroid collision
25. Sum of subarray ranges
26. Remove k digits
27. Largest histogram rectangle
28. Maximal rectangle of ones
29. Sliding window maximum
30. Stock span
31. Celebrity problem
32. LRU cache

All sixteen exact source paths and implementations were inspected in the user's `DhavalPanchal252/DSA-CPP` repository, `11_Stack_Queue`. Reference solutions are independently written with standard C++20. The upstream repository remains unchanged.

## Arena decisions and improvements

- Prefix-to-postfix accepts valid expressions over single ASCII alphanumeric operands and binary operators, using an indexed expression tree to avoid quadratic intermediate string copying.
- Next greater/smaller use NONE for absent candidates (so a real -1 is unambiguous). Reference array B is distinct, repeated query values are allowed, and absent query values return NONE. Circular search moves at most one full circuit, with strict comparison.
- Counting greater suffix elements uses coordinate compression and a Fenwick tree rather than the source quadratic query loop. Queries are zero-based and all later greater indices count; equals do not.
- Rainwater and area computations use signed 64-bit totals. Subarray minimum and range sums are exact, not modulo, with consistent tie ownership to avoid double-counting equal extrema. Asteroid magnitude comparison safely handles INT_MIN.
- Remove-k-digits deletes exactly k before stripping leading zeros, and normalizes an empty/all-zero answer to 0. Histogram/empty-matrix area is zero. Maximal rectangle reads supplied binary matrix rows rather than a fixed demo.
- Sliding windows require 1<=k<=n except n=0, k=0. Stock span computes a standard sequence statistic on supplied values; no forecasting or investment action.
- Celebrity input is a supplied binary relation matrix; diagonal is ignored, n=0 returns -1, n=1 returns 0. O(n) candidate search is separate from O(n²) input time and storage.
- LRU uses standard list iterators plus a hash map instead of manual allocation. PUT returns OK, GET returns its value or MISS, SIZE returns count. Zero capacity retains nothing; updating or reading a stored key refreshes recency. Complexity is expected O(1) per operation.
- Whitespace-normalized output grading cannot enforce the required internal algorithm or container choice. Extra cases are developer fixtures, not hidden online-judge cases.

## Verification

Optional native runner; requires g++ on PATH or set $env:CXX to a C++20 compiler executable:

```powershell
node scripts/stacks-queues-advanced/native-check.mjs
```

- 16 reference builds with `-std=c++20 -Wall -Wextra -Werror -pedantic-errors`; 4,384 native executions passed (48 public samples + 4,336 deterministic extra fixtures).
- All 16 starter programs passed C++20 syntax-only checks.
- 40 reconstructed curriculum/roadmap tests passed, including full 32-source Stacks & Queues coverage and independent exhaustive/brute-force, greedy-window and ordered-map oracles.
- Repeated installation left all three edited file hashes unchanged. The preexisting problems.ts remained an unchanged byte prefix.
- The full Windows checkout, lint, React/Vite build, browser/WebAssembly runtime and account UI are not verified here. Please run the full local verification commands.
