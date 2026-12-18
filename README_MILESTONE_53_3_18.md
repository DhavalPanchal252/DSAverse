# DSAverse 53.3.18 — Recursion & Backtracking

This incremental milestone builds on 53.3.17 (Dynamic Programming). Reviews use the unchanged pinned DSA-CPP files already bundled in the application. Routes, styling, Arena reference programs, GitHub source bundles, database and saved user progress are unchanged.

## Install on Windows

Save the ZIP in Downloads. Stop the dev server with Ctrl+C and run:

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Recursion_Backtracking_Approach_Review_Milestone_53_3_18.zip" -DestinationPath . -Force
node scripts/recursion-approaches/install.mjs --check
node scripts/recursion-approaches/install.mjs
if ($LASTEXITCODE -eq 0) { pnpm dev }
```

The installer needs no new dependency, migration, secret or C++ compiler. The project specifies Node 22.19.0 or newer; the installer also enables TypeScript stripping when required by Node 22.17.1. The preflight checks prerequisites and accepts Windows line endings. Unexpected local edits are rejected before any files are changed. On installation it copies two updated files and three test scripts, backs up the replaced files in a dated sibling folder, and runs 11 targeted tests. If testing fails it restores the affected files; reinstallation is a no-op.

## Coverage

| Review | Count |
|---|---:|
| Recursion and Backtracking lessons | 36 / 36 |
| Selectable original approaches | 41 |
| Distinct detected functions/helper definitions | 74 |
| Cumulative reviewed lessons | 429 / 509 (84.3%) |
| Cumulative original approach selections | 741 |

Every reviewed method includes an idea, three implementation-specific steps, time and auxiliary-space complexity, explanation of the complexity and source-specific notes. Returned result storage is separated from auxiliary memory. Recursion depth, value copies, branch bounds, duplicate handling, output costs and state restoration are described for the actual code. Source links open exact pinned ranges. Helpers are shown separately; a copied individual excerpt may require its original helpers, file-level constants, headers or enclosing class. The Practice reference is the existing complete runnable solution for the lesson, not a new code implementation for every theoretical method.

## Lessons to check

| Lesson | Learning details |
|---|---|
| [Print name](http://localhost:5173/problem/recursion-print-name?tab=solution) | Original hardcodes the name and falls off a non-void function; the practice reference is shown first. |
| [Fibonacci](http://localhost:5173/problem/recursion-fibonacci?tab=solution) | Naive recursion's exponential call tree, integer range and independent memoized editorial. |
| [Sort stack](http://localhost:5173/problem/recursion-sort-stack?tab=solution) | The original helpers copy stacks on return; worst-case copy-inclusive cost is O(n³) rather than O(n²). |
| [Binary strings](http://localhost:5173/problem/recursion-binary-strings?tab=solution) | 1-first order, Fibonacci count and quadratic live string-copy storage. |
| [Subsequence sum](http://localhost:5173/problem/recursion-subsequence-sum?tab=solution) | Short-circuit existence and related counting approaches use two different helpers with the same name. The full original file is not compilable as one translation unit. |
| [Combination sum](http://localhost:5173/problem/backtracking-combination-sum?tab=solution) | Reuse by retaining the candidate index. Original omits the empty target-zero combination. |
| [Unique subsets](http://localhost:5173/problem/backtracking-unique-subsets?tab=solution) | Compare set-based post-deduplication with sorted sibling skipping. |
| [Permutations](http://localhost:5173/problem/backtracking-permutations?tab=solution) | Used-position flags versus in-place swapping and restoration. |
| [N-Queens](http://localhost:5173/problem/backtracking-n-queens?tab=solution) | Column-wise attack scans and full-board output compared with the independent row/diagonal-based reference. |
| [Word break](http://localhost:5173/problem/backtracking-word-break?tab=solution) | Exponential unmemoized original compared with the cached suffix reference. |
| [Expression operators](http://localhost:5173/problem/backtracking-expression-operators?tab=solution) | Leading-zero pruning and multiplication precedence via the previous signed term. |

Important: all original source is preserved faithfully, including mistakes. The name-printing function is compiled but deliberately not executed because it lacks a return; unsafe empty-stack calls are not executed. Sudoku's original helper does not validate givens or report wrapper failure, and the practice reference remains first. Other differences are labeled on their individual approach cards.

## Verification

- 152 active regression tests passed, including all 508 source blob hashes, exact ranges, mapped/legacy selection behavior, and source-specific complexity assertions.
- All 36 formatted practice implementations compiled as strict C++20 with warnings as errors. 807 input/output cases passed (108 published samples and 699 additional cases), including independently enumerated small cases.
- Native GNU++17 syntax audit: 35 full original files passed; one combined file reproduced two expected compiler errors (conflicting helper at line 219, duplicate main at line 249). All 41 source selections compiled in isolated harness namespaces; 40 were safely exercised, one intentionally excluded from execution due to undefined behavior. These are small probes, not exhaustive correctness proofs.
- TypeScript and Vite production build passed. Three existing lint warnings, zero lint errors; Vite retains the large-bundle warning.
- Browser checks covered 19 original selections across 14 representative lessons, exact excerpts and GitHub line links, helper and full-file switching (including both same-named helpers), reference mode, code wrapping and widths on dark desktop at 1440 px and light mobile at 375 px. Tests used simulated health and guest session responses, not live OAuth or cloud synchronization.
- One pre-existing guest Arena regression in scripts/production-foundation/foundation.test.mjs remains outside the 152 passing active tests. This milestone does not alter Arena internals.
- Installation checked on Linux and Node 22.17.1/24.24.0, including preflight, exact installed bytes, backup, repeat install, rejection of edited files and altered payloads, controlled rollback and CRLF acceptance. Windows itself was not tested.

## Optional local checks

```powershell
node --test scripts/recursion-approaches/recursion-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

The following optional native checks require GNU C++:

```powershell
node scripts/recursion-approaches/native-reference-check.mjs
node scripts/recursion-approaches/native-original-check.mjs
```
