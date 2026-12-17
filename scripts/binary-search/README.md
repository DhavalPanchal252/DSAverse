# DSAverse Milestone 18 — Binary Search Part 1

Requires installed Milestone 17. From DSAverse root run `node scripts/binary-search/install.mjs`. It adds 16 entries to the existing catalog, updates the two catalog/roadmap count tests, and backs up affected files to a sibling directory. Repeat installation makes no changes. No dependencies or compiler/UI modifications.

## Exercise contracts
- Sources 2 through 17 of `08_Binary_Search/` are mapped individually. The existing `1_binarySearch.cpp` lesson is unchanged. Source 4 is empty; its lower-bound-based insertion exercise is newly authored.
- Bounds/insertion use zero-based indices, with n as the end sentinel. Floor and ceiling output NONE when absent, so negative one is valid data. First/last returns both indices. Rotated search with duplicates outputs YES/NO; worst case is linear. Minimum permits duplicates; rotation count requires distinct values and reports right rotations modulo n.
- Peak finding requires a strictly unimodal array (including fully ascending or descending), making the output unique for the current token checker. Singleton search requires exactly one single occurrence and pairs of every other value.
- Exact nth root reads x then p and returns the root rather than the power. Integer roots avoid floating-point equality and overflow. Koko returns -1 when the hours are fewer than the nonempty piles. These are explicit learning contracts, not necessarily byte-for-byte output from original demonstration programs.
- All 16 lessons include three public samples, prerequisites, hints, a reference approach, dry run, common mistakes, and starter/reference code. No changes to upstream GitHub repository.

## Validation
`node --experimental-strip-types --test scripts/binary-search/binary-search.test.mjs scripts/arrays-advanced/arrays-advanced.test.mjs scripts/arrays/arrays.test.mjs scripts/hash-sort/hash-sort.test.mjs scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs`

Expected 40 tests. Full available suites in reconstructed Milestone 17 guest/account variants passed 42 and 46 tests respectively. Reinstall checksums matched.

Optional native verification (requires g++ on PATH or set CXX to a compatible compiler): `node scripts/binary-search/native-check.mjs`. All 16 C++20 reference programs compiled with strict warnings, 856 executions passed (48 public, 808 additional). Extra cases include 100000 piles and 64-bit roots. Native stress inputs can exceed browser Arena limits. No full React build or WebAssembly run performed here; verify `pnpm build`, `pnpm lint`, `pnpm dev` locally. The sample checker cannot enforce algorithm selection.
