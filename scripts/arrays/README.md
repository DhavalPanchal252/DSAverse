# Milestone 16 — Arrays, Part 1

Requires Milestone 15. Extract this archive into the DSAverse project root. Run:

```powershell
node scripts/arrays/install.mjs
node --experimental-strip-types --test scripts/arrays/arrays.test.mjs scripts/hash-sort/hash-sort.test.mjs scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 139 reviewed practice problems (138 source-mapped plus standalone Array Sum), with 26 of 42 Arrays rows ready when the complete catalog is present. The 16 existing source entries numbered 25–40 remain for Part 2. Earlier practice lessons are not replaced.

## New content

| ID | Original file in 07_Arrays |
|---|---|
| arrays-rotate-left-d | 6_leftRotatebyD.cpp |
| arrays-recursive-bubble-review | 6_bubble_recursion.cpp |
| arrays-union | 9_findUnionOfTwoSortedArray.cpp |
| arrays-intersection | 10_findIntersectionOfTwoSortedArray.cpp |
| arrays-missing-number | 11_findMissingNumber.cpp |
| arrays-consecutive-ones | 12_maximumConsecutiveOnes.cpp |
| arrays-single-number | 13_numberThatAppearsOnes.cpp |
| arrays-longest-subarray-sum | 14_longestSubarrayWithsum.cpp |
| arrays-sort-colors | 16_sortArrayOf_0s_1s_2s.cpp |
| arrays-majority-half | 17_majorityElementHalf.cpp |
| arrays-stock-profit | 19_profitMaximizeStockProce.cpp |
| arrays-alternate-balanced | 20_alternativePosNeg.cpp |
| arrays-alternate-general | 21_alternativePosNeg2.cpp |
| arrays-next-permutation | 22_next_permutation.cpp |
| arrays-leaders | 23_leaders.cpp |
| arrays-longest-consecutive | 24_longestConsecutiveSequence.cpp |

Each new lesson has an explicit input/output contract, prerequisites, three explained examples, hints, a reference approach with complexities, dry run, common mistakes, starter and complete C++20 solution. The original GitHub files are unchanged. The empty 6_bubble_recursion.cpp is represented as a review exercise; 6_leftRotatebyD.cpp is corrected to match its left-rotation filename. Missing-number input has n−1 distinct values; majority means strictly more than half; union is distinct while intersection preserves matching multiplicities; zero belongs to the nonnegative group. Leaders use strict greater-than. Longest subarray sum supports negatives with first-occurrence prefix sums. Empty intersection/union and missing majority output NONE. No new interactive visualization is installed.

## Validation

16 reference solutions compiled under native C++20 with -Wall -Wextra -Werror -pedantic-errors. 495 executions passed (48 public samples + 447 additional cases). The extra-case expectations are generated using Python oracles including brute-force subarray sums, sorted permutations for small inputs, frequency counts and sorted sets. Reproduce with `node scripts/arrays/native-check.mjs` when g++ is installed or CXX points to a compatible compiler. Both reconstructed guest and account variants passed 36 regression tests. Repeat installation verified by matching SHA256 hashes of modified files. The installer backs up affected files outside the project and only appends problem content and updates two test files' catalog-count expectations. No new npm dependencies. Actual local React build, lint, browser compilation and user state still require verification on the user's machine. Larger native-only stress inputs may exceed the browser Arena byte limits; the small public samples do not. Public sample checking validates output tokens, not algorithm use or complexity, and is not a trusted judge.
