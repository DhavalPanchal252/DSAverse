# Milestone 10 — C++ Basics

Requires the Milestone 9 workspace (with or without accounts and the Fast Refresh patch). Run `node scripts/basics/install.mjs` from the project root after extracting the ZIP. The installer validates anchors before changing anything and backs up modified files in a sibling directory. A second run is a no-op. It appends to the problem registry rather than replacing previous content. Existing roadmap keys use original paths; no browser storage is modified.

## Content
31 original `01_BASICS/` paths, 8 fundamentals + 23 pattern exercises. Each has a contract, 3 public samples, starter, progressive hints, editorial, dry run, complexity, mistakes and portable C++ solution. No extra dependencies. `16_pattern .cpp` includes a space in its filename. The repeated pyramid is intentionally an alternate construction. Suffix alphabet pattern uses the nth letter rather than fixed E; hourglass preserves the original repeated narrowest row. The input/output contracts of the foundational lessons are adapted from the source (not exact clones of the original output); the original repository is unchanged.

Pattern checking keeps leading/internal spaces and line breaks, normalizes CRLF, and ignores trailing horizontal whitespace and final newlines. The other existing exercises keep token-based comparison. This is a public sample checker, not a trusted grader. For non-pattern exercises a correct output alone does not prove a student used the requested programming construct.

## Verify
```
node --experimental-strip-types --test scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```
Optional native reference checks if g++ (or CXX) is installed: `node scripts/basics/native-check.mjs`. This compiles each supplied reference solution in a temporary directory and runs all allowable pattern sizes plus the 24 foundation samples. It does not run arbitrary user code. Full browser compiler testing is still required separately.

Expected: 45 reviewed entries / 509 (assuming unchanged catalog); Basics 31/31 ready, existing completion state unchanged. Open `/roadmap`, expand Basics and its subgroups, or `/problem/cpp-basics-15?tab=editorial`. The old 14 reviewed problems remain. For rollback stop the development server and restore backed-up files to their original paths.
