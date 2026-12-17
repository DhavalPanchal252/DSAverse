# Milestone 13 — Recursion & Backtracking, part 1

Requires Milestone 12. Extract into the project root, then run:

```powershell
node scripts/recursion/install.mjs
node --experimental-strip-types --test scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 94 reviewed practice problems, 93 linked source files, 509 total roadmap entries. 18 of 36 recursion source entries are covered: all 9 basic files and advanced files 1–9. The remaining 18 advanced files are not modified. The installer adds content to the existing schema and changes two regression-test counts. It backs up original files beside the project, and repeat installation is a no-op. Existing source paths, progress, bookmarks and notes are unchanged. No dependencies.

Open `/learn/recursion`, `/problem/recursion-factorial`, `/problem/recursion-fibonacci?tab=editorial`, `/problem/recursion-power-set`, `/playground?problem=recursion-count-subsequence-sum`.

All lessons include three public examples, hints, approaches, written dry runs, reference C++20 solutions and starter code. Output contracts intentionally normalize or generalize some original examples. Subsequences count distinct index selections (duplicates retained), empty subsequence is allowed for target-sum problems, and enumeration output is ordered. Existing token-based output comparison is retained; it checks order/multiplicity but does not enforce line breaks. Decimal exponentiation requires fixed eight decimal places. Source files are not modified.

Validation: 18 native C++20 reference solutions and 178 executions (54 public examples + 124 extra cases) passed using strict g++ warnings. Reproduce with `node scripts/recursion/native-check.mjs` when g++ is available (optional CXX environment variable). 30 regression tests were run in each reconstructed project variant. Browser compiler and full React build must be tested locally. No trusted grading or new visualizer is introduced.
