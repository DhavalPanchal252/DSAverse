# DSAverse Milestone 27 — Sliding Window

Requires Milestone 26 installed. Stop the dev server, commit/backup any local edits, then extract into the existing DSAverse project root. Run in PowerShell:

```powershell
node scripts/sliding-window/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/sliding-window. This adds 13 lessons (289 → 302 total, 301 source-linked), completing 13 of 20 modules. Next: Heaps (12 source files).

## Included lessons

1. Longest subarray with sum at most K
2. Maximum points from the two ends
3. Longest substring without repeated characters
4. Maximum consecutive ones after K flips
5. Fruit baskets — at most two distinct types
6. Longest substring with at most K distinct characters
7. Longest repeating character replacement
8. Count binary subarrays with exact sum
9. Count subarrays with exactly K odd numbers
10. Count substrings containing a, b and c
11. Count subarrays with exactly K distinct integers
12. Minimum window substring
13. Minimum window subsequence

All 13 original source files in the user's DhavalPanchal252/DSA-CPP repository, folder 13_Sliding_Window, were inspected. Exact paths and source blob hashes are recorded in source-map.json. The C++20 practice/starter programs and editorial explanations are independently written. The upstream repository is not modified.

## Implementation and grading choices

- Longest sum-at-most-K explicitly requires nonnegative array values; otherwise shrinking is not valid. Fixed-size endpoint selection supports negative scores and K=0.
- Running totals and counts that may exceed signed 32-bit bounds use long long. The 100,000-element all-zero case has 5,000,050,000 valid nonempty intervals.
- Empty arrays and empty source strings are accepted. Where K is required it is nonnegative. Strings are line-based to preserve spaces in the no-repeats exercise; other exercises use the alphabet specified in their contract.
- Character replacement uses actual 26-letter maximum frequency each time; this avoids misleading stale-window invariants and fixes the stray uncommented line in the original program.
- Exactly-K count exercises subtract atMost(K−1) from atMost(K). For negative odd numbers, (x % 2 != 0) is required, rather than treating the raw remainder as a nonnegative indicator.
- All-three-letters uses a last-occurrence method equivalent to counting valid windows.
- Minimum window substring respects multiplicities, minimum window subsequence respects order. Both require a nonempty target, break ties by earliest start, and use NONE for failure so the exact-output grader has a single canonical representation.
- Minimum window subsequence uses O(nm) prefix-state DP with O(m) auxiliary space rather than the original forward/backtrack algorithm. Source length is limited to 10,000 and target length to 100.
- Time/space complexities exclude storage for input/output unless explicitly stated. Hash-map time is expected time.
- The existing output-only judge cannot require a particular algorithm or complexity. Extra fixtures are developer checks, not hidden online-judge tests. No new UI, cloud services, dependencies or account/progress changes.

## Installer

The installer validates the predecessor marker, schema, source map, duplicate IDs/source paths, and exact prior count anchors. It appends to apps/web/src/arena/problems.ts and changes only the test counts in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Original copies are placed in a sibling timestamped backup directory; if a write fails, all three are restored. Running the installer again is a no-op.

## Developer verification

Optional native check requires a C++20 g++ compiler on PATH (or set $env:CXX to another compatible compiler executable):

```powershell
node scripts/sliding-window/native-check.mjs
```

The package contains 39 public samples and 2,946 deterministic extra fixtures, including exhaustive small binary arrays, repeated target letters, empty inputs, equal-length ties, signed parity, and large 64-bit sums/counts. Native verification checks all starter programs with strict C++20 syntax flags and compiles each reference with strict warnings. The Node test independently checks expected outputs using interval enumeration and closed-form large cases.

All 48 reconstructed content, curriculum, ingestion, and roadmap regression tests passed, including all 13 exact source mappings. Installation twice preserved the three file hashes; the previous problems.ts bytes are unchanged as a prefix.

Limitations: local Windows checkout, full UI, browser/WebAssembly compiler, account UI, lint and Vite build not verified here. Run the full local commands above.
