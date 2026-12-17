# DSAverse Milestone 19 — Binary Search Part 2

Requires Milestone 18. Stop the dev server, extract into the DSAverse root and run `node scripts/binary-search-advanced/install.mjs`. The installer checks the previous milestone, prevents duplicate IDs/source paths, stages all edits before writing, and backs up the three affected files to a sibling directory. Repeat installation is a no-op. It adds 15 problems (186 total, 185 source-linked), with three public samples each. No new npm dependencies.

## Verification

From the project root, in PowerShell:

```powershell
node --experimental-strip-types --test scripts/binary-search-advanced/binary-search-advanced.test.mjs scripts/binary-search/binary-search.test.mjs scripts/arrays-advanced/arrays-advanced.test.mjs scripts/arrays/arrays.test.mjs scripts/hash-sort/hash-sort.test.mjs scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected curriculum suite: 42 passing tests. Full available suites on reconstructed snapshots: 44 guest-only / 48 account-enabled. Optional native testing requires g++ with C++20 support on PATH (or set CXX to a compiler executable): `node scripts/binary-search-advanced/native-check.mjs`. It compiles all 15 reference solutions using -Wall -Wextra -Werror -pedantic-errors and runs 45 public samples plus 589 additional cases. Large stress inputs in extra-cases.json are offline only; the existing browser Arena has lower input/output limits.

## Contracts and deliberate decisions

- Source paths preserve exact spellings, including both files prefixed 25. Original GitHub files are not modified.
- Shipping allows at most D days; allocation, array split and painter partition require exactly k nonempty contiguous groups. Values are positive, so a feasible solution with fewer groups can be split without raising the capacity. Invalid group counts return -1.
- Aggressive cows requires distinct stalls and at least two cows. Infeasible counts return -1.
- Gas station source is empty. The new exercise searches integer millionths and reports the least grid value at or above the true optimum, with exactly six decimals. It is not conventional nearest rounding. Required extra stations for scaled gap G and allowed gap d is (G-1)/d using integer division. This avoids floating-point/tolerance issues in the token comparator.
- Median output has exactly one decimal digit. Kth rank is one-based, invalid rank returns NONE. Empty arrays are allowed provided the combined array is nonempty.
- Row with maximum ones returns earliest tied row; an all-zero matrix returns -1. Matrix I requires globally sorted row-major order; Matrix II only requires sorted rows and columns.
- 2D peak input has adjacent unequal values and exactly one strict peak; missing neighbors are treated as negative infinity. This deliberate restriction makes exact-output grading unambiguous, rather than accepting arbitrary valid peaks.
- Algorithm complexity describes the core algorithm after input loading; input storage is excluded from auxiliary space. The public output checker cannot enforce algorithm choice.

Full React production build, lint and browser WebAssembly execution are not verified here; run those commands locally. Existing UI, compiler configuration, local storage, authentication and roadmap keys are not edited.
