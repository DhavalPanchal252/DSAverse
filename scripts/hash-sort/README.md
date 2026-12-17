# Milestone 15 — Hashing & Sorting

Requires Milestone 14. Extract into the DSAverse project root, then run:

```powershell
node scripts/hash-sort/install.mjs
node --experimental-strip-types --test scripts/hash-sort/hash-sort.test.mjs scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 123 reviewed practice lessons (122 mapped original source files plus standalone Array Sum), 509 roadmap entries with the full imported catalog. Six hashing sources and eight sorting sources now have lessons; the original three curated sorting lessons are retained unchanged.

New problem IDs:
- `hashing-linear-frequency`, `hashing-integer-table`, `hashing-character-scan`, `hashing-character-table`, `hashing-map-frequency`, `hashing-frequency-extrema`
- `sorting-merge`, `sorting-quick`, `sorting-recursive-bubble`, `sorting-recursive-insertion`, `sorting-recursive-selection`

Each new lesson includes prerequisites, contract, three examples, hints, algorithm explanation, complexity, dry run, mistakes, starter and reference solution. Original files are not modified. Contracts intentionally specify multiple queries, ASCII character handling, missing-key count zero and smallest-key tie breaking. Quicksort uses three-way partitioning with a copied middle pivot and smaller-side recursion; it is still quadratic in the worst case. Recursive bubble sort sets the swap flag only when swapping. Merge sort reuses a buffer. Native C++20 solutions avoid variable-length arrays.

The installer appends content and updates only the two existing test files' catalog count expectations; backups are created next to the project. Repeating installation is a no-op. No additional npm dependencies, no changes to UI, compiler, original sources or progress keys.

Validation: all 11 native C++20 reference solutions compiled with strict warnings and passed 373 execution checks (33 public samples + 340 additional cases); extra expected results were generated independently using Python counts and sorting. Reproduce with `node scripts/hash-sort/native-check.mjs` with g++ installed or CXX set. 34 JS regression tests passed in each reconstructed guest-only and account-enabled project. Full React build and browser WebAssembly compilation remain to be verified locally. All public samples fit the existing arena byte caps. Large native-only stress cases may exceed the arena's 16 KiB stdin or 32 KiB output cap even though they satisfy algorithmic constraints; those cases are not sent to the browser. The sample checker compares whitespace-separated output tokens, not the implementation or time complexity; it does not enforce the use of the requested sorting algorithm. No trusted judge or new visualization is included.
