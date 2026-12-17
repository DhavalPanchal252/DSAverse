# DSAverse Milestone 17 — Arrays Part 2

Requires Milestone 16. From the DSAverse repository root, run:

```powershell
node scripts/arrays-advanced/install.mjs
```

The installer checks source anchors, duplicate IDs and paths before writing, backs up all modified files in a sibling directory, and restores them on a write error. Repeat installation is a no-op. Keep a Git checkpoint before installation. It appends 16 new problems and editorials, updates the global coverage tests, scopes the previous Arrays Part 1 test to its own source paths, and fixes the pending-row filter test to use a synthetic pending row (the Arrays module is now complete). It does not change UI components, compiler settings, dependencies, source keys or student storage.

## Verification

```powershell
node --experimental-strip-types --test scripts/arrays-advanced/arrays-advanced.test.mjs scripts/arrays/arrays.test.mjs scripts/hash-sort/hash-sort.test.mjs scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
```

Optional native verification (requires a C++20 g++ executable on PATH; or set the CXX environment variable to the compiler path):

```powershell
node scripts/arrays-advanced/native-check.mjs
```

Native verification compiled all 16 reference programs with -Wall -Wextra -Werror -pedantic-errors, passed 48 public samples and 383 additional checks. The named regression suite passed 38/38 in both reconstructed guest and account-enabled variants, broader suites passed 40/40 and 44/44 respectively. Repeat installation and TypeScript syntax checks passed. Full React builds and browser/WASM execution are not verified in this environment. Large stress cases intentionally exceed current browser sample limits. Public sample checks do not constitute a trusted judge or enforce algorithm choice. For matrix and tuple output, the existing token checker ignores line breaks but verifies token order and multiplicity.

## Source mapping and contract choices

All 16 original paths in 07_Arrays, numbered 25–40, were reviewed. The original repository is not modified. The new content explicitly defines:

- Set matrix zeroes uses the original zero positions, without a sentinel collision for negative values.
- Rotation accepts one square dimension and reverses every transposed row.
- Spiral traversal works for rectangular matrices, including one row or column.
- Prefix sum/XOR counts use 64-bit counters. XOR inputs are nonnegative.
- Pascal's triangle outputs the full triangle, at most 60 rows, using integer additions.
- Majority > n/3 verifies both candidates, outputs ascending values or NONE.
- Three/four sum use distinct indices, distinct value tuples and lexicographic ordering (NONE for no result). Limits are 300 and 100 elements, respectively; sums and targets use 64-bit arithmetic.
- Longest zero-sum subarray uses earliest prefix positions and O(n) auxiliary space.
- Intervals are closed and touching endpoints merge.
- Merge sorted arrays uses m valid entries plus n reserved slots in the destination, then n entries in the second input; no placeholder values are read. This matches the original backward merge algorithm but clarifies its interface.
- Repeating/missing values have an exact one-duplicate/one-missing contract, with arithmetic promoted before multiplication.
- Inversions and reverse pairs count strict inequalities and use wide counters; reverse pairs also promote the doubled value before multiplication.
- Maximum product uses both maximum/minimum ending products; all contiguous products must fit signed 64-bit range.

Coverage after installation: 155/509 catalog entries, including all 42 Arrays entries (41 sources and one standalone exercise). Seven modules complete.
