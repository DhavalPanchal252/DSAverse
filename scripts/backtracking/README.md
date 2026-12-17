# Milestone 14 — Recursion & Backtracking, part 2

Requires Milestone 13. Extract into the DSAverse project root and run:

```powershell
node scripts/backtracking/install.mjs
node --experimental-strip-types --test scripts/backtracking/backtracking.test.mjs scripts/recursion/recursion.test.mjs scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 112 complete practice lessons, 111 mapped source files, 509 roadmap entries with a full catalog. All 36 recursion source files now have reviewed content. The installer only appends the problem/editorial content and updates existing test expectations; backups are created alongside the project, and repeat installation is a no-op. No new npm dependencies, no changes to original source files, UI, compiler, or local progress keys.

Open `/learn/recursion`, `/problem/backtracking-combination-sum`, `/problem/backtracking-n-queens?tab=editorial`, `/problem/backtracking-sudoku`, or `/playground?problem=backtracking-expression-operators`.

Each lesson includes three examples, hints, a recursive approach, complexity, written dry runs, mistakes, starter code, and C++20 solution. Output contracts intentionally differ from some original demos: target subsequences retain index multiplicity and visit include first; bracketed integer/string sequences preserve group boundaries under the token-based checker; N-Queens outputs 1-based columns per row; Sudoku uses unique-solution puzzles (or reports NONE for impossible puzzles); maze uses NONE or EMPTY where needed. Input limits bound combinatorial output; all output ordering is deterministic. Word Break includes memoization. No new visualizer or trusted judge is included.

Validation: 18 strict native C++20 builds and 183 execution checks (54 public samples + 129 additional cases). Reproduce with `node scripts/backtracking/native-check.mjs` with g++ installed (or set CXX). The extra cases use independently generated expected outputs, including exhaustive small enumerations and seeded cases. 32 regression tests passed in each reconstructed guest and account-enabled project. Full React build, browser compilation and performance must be verified on your machine. The current sample checker is not a trusted judge and ignores whitespace between tokens for these exercises.
