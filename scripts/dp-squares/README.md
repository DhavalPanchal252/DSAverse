# DSAverse Milestone 47 — Dynamic Programming Part 8 (Square DP)

Requires Milestone 46 installed. Stop the dev server, commit or back up the project, and extract into the existing root. PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Dynamic_Programming_Part_8_Milestone_47.zip" -DestinationPath D:\DSAverse -Force
node scripts/dp-squares/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds 2 practice-ready lessons, increasing 492 to 494 total practice problems (493 source-linked). DP has 58/58 original source files covered. 19 of 20 modules are fully covered; Graphs remains complete (58/58). Remaining: 0 DP and 15 Advanced Strings lessons.

## Added lessons

| Original source | Lesson |
|---|---|
| 56_MaximumRectangle.cpp | Maximum rectangle of ones |
| 57_CountSquareSubmatricesWithAllOnes.cpp | Count square submatrices with all ones |

All source files in this group were inspected in DhavalPanchal252/DSA-CPP. source-map.json records exact original paths and Git blob hashes; all-dp-source-map.json records the entire 58-file DP inventory. Original source files are unchanged. Each lesson contains explicit input/output constraints, three public examples with explanations, hints, three or more approaches with time/space costs, dry run, common mistakes, prerequisites, compilable starter and portable C++20 reference.

## Curriculum decisions

- **Maximum rectangle of ones:** The original example’s area is 6; the displayed valid rectangle is height 2 and width 3. Rolling input and a single-stack scan avoid storing the whole matrix.
- **Count square submatrices with all ones:** Uses the original bottom-right recurrence with rolling rows and a 64-bit accumulator.

## Installer behavior

Checks 2 unique IDs and source paths, Milestone 46 marker, duplicate IDs and mappings, and previous test count anchors. Appends only to apps/web/src/arena/problems.ts and updates scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Timestamped sibling backup is created before writes and restored on write failure. Repeat installation is a no-op. Prior lessons, UI, dependencies, account data and learner progress are untouched.

## Developer verification

Optional native compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-squares/native-check.mjs
```

6 public examples plus 1,557 deterministic extra fixtures (1,563 total). Includes all binary matrices up to 3×3 for selected dimensions, random matrices, empty rows/columns, repeated heights, all zeros, checkerboards, narrow strips and full 1,000×1,000 matrices. Python uses prefix-sum rectangle enumeration, row/column boundaries, and suffix square counts. JS uses row bands, prefix sums, independent boundary states and top-left suffix DP.

All 88 reconstructed curriculum, ingestion, content and roadmap regression tests passed. Verified exact source links, earlier DP and Graph links, complete DP source inventory, prior registry byte prefix, repeat-install hashes and missing-predecessor rejection without changes. All 2 starters passed strict C++20 syntax checks; all 2 references compiled with -Wall -Wextra -Werror -pedantic-errors; all 1,563 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
