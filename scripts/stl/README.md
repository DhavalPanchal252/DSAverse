# Milestone 11 — Standard Template Library

Requires Milestone 10 (C++ Basics). Stop the development server and back up any local edits before extracting this archive at the project root. Run `node scripts/stl/install.mjs`. The installer checks the required anchors before writing, saves originals outside the project directory, and is idempotent. It changes only `apps/web/src/arena/problems.ts` and the existing content/roadmap regression test counts. All previous lesson IDs and source paths remain unchanged. No npm packages or UI changes.

Run:

```
node --experimental-strip-types --test scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 26 tests pass, 67 reviewed exercises (22 STL + 31 Basics + 14 previous), 66 linked original source entries plus standalone Array Sum. Open `/roadmap`, expand Standard Template Library, or visit `/learn/stl`. The existing catalog ingestion must have been run to show original source entries.

Each lesson contains a new input/output contract adapted from its source, constraints, prerequisites, starter, three explained examples, progressive hints, steps, complexity, dry run, common mistakes, portable reference solution and source caution. This is an introductory STL curriculum matching the 22 original source files, not an exhaustive specification of the entire C++ standard library. STL exercises use the existing whitespace-token checker (line boundaries are not enforced); pattern checks from Milestone 10 remain unchanged. Public samples are not trusted grades. The permutation limit is six letters to keep output within existing browser limits.

Optional native solution checks (requires a C++20 compiler, g++ by default or set CXX):

```
node scripts/stl/native-check.mjs
```

All 22 reference solutions compiled with -Wall -Wextra -Werror -pedantic-errors and passed 330 executions (66 public examples and 264 additional deterministic cases computed with Python sequence/set/counter/permutation oracles). Browser compilation, full React build and lint require local verification. The original GitHub source repository is not modified.
