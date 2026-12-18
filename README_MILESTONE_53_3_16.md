# DSAverse 53.3.16 — Graphs

This incremental update builds on Milestone 53.3.15 (Binary Search Trees). It adds source reviews to all 58 Graphs lessons. It leaves the pinned C++ files, Arena solutions, routes, styles, accounts, progress keys and database unchanged.

## Install on Windows

Save the ZIP in Downloads. Stop the development server with Ctrl+C. Run the following in PowerShell from your existing 53.3.15 project.

```powershell
Set-Location D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Graphs_Approach_Review_Milestone_53_3_16.zip" -DestinationPath . -Force
node scripts/graph-approaches/install.mjs --check
node scripts/graph-approaches/install.mjs
if ($LASTEXITCODE -eq 0) { pnpm dev }
```

The project specifies Node 22.19.0 or newer. The installer also handles the TypeScript test flag needed on Node 22.17.1. It requires no new packages, C++ compiler, secrets or migrations.

The archive extracts a README and an installer folder. The preflight checks both the incoming files and existing project files, allowing Windows line endings. If you see an unexpected-file message, preserve your edits and compare the indicated file with 53.3.15. The installer updates the reviewed approaches and their counts, adds three test scripts, and saves the old files to a dated sibling folder. It runs 11 targeted tests, restores changed files on failure, and leaves a successful installation alone on a second run.

## What learners get

| Included in Graphs | Count |
|---|---:|
| Lessons with source reviews | 58 of 58 |
| Selectable original approaches | 59 |
| Primary non-driver functions | 55 |
| Required helper functions | 38 |
| Member operations inside two disjoint-set classes | 4 |
| Input-reading main programs | 2 |

The 55 primary functions, 38 helpers and 4 member operations account for all 97 detected non-driver functions. The approach selector groups helpers with the implementation they support. It also includes the two whole classes and two input programs, giving 59 selectable originals. Across the site, 338 of 509 lessons now have 535 reviewed source options. The remaining lessons retain their previous content.

Each reviewed option includes the core idea, three steps, time and auxiliary-space derivations, a source note and exact lines from the [pinned DSA-CPP revision](https://github.com/DhavalPanchal252/DSA-CPP/tree/009e6e3b07aae942da0d1e125a3a70ccf652648f). Where a different method or output rule matters, the existing editorial option remains available. Use **Practice reference** for the complete runnable program.

## Good lessons to open first

| Lesson | What to compare |
|---|---|
| [Word Ladder II](http://localhost:5173/problem/graph-word-ladder-2?tab=solution) | Keeping entire paths in the queue versus storing shortest predecessors. Try two routes that reach the same word at the same depth. |
| [Course Schedule DFS](http://localhost:5173/problem/graph-course-schedule-dfs?tab=solution) | The working practice reference opens first. The original has a bare `prereq -> course` at line 108. |
| [Course Schedule BFS](http://localhost:5173/problem/graph-course-schedule-bfs?tab=solution) | The BFS function works separately. The original file’s DFS alternative fails to compile at line 86. The selector labels it explicitly. |
| [Minimum effort](http://localhost:5173/problem/graph-min-effort?tab=solution) | A valid height jump of 10⁹ equals the original sentinel and can be skipped. |
| [Cheapest flights](http://localhost:5173/problem/graph-cheapest-flights?tab=solution) | Why a city can be expanded repeatedly under a stop budget and how bounded Bellman–Ford keeps layers separate. |
| [DSU by size](http://localhost:5173/problem/graph-dsu-size?tab=solution) | Inspect both member operations. The original keeps sizes private, while practice also accepts size queries. |
| [Bridges](http://localhost:5173/problem/graph-bridges?tab=solution) | Why disconnected graphs require multiple roots and parallel edges require an incoming edge ID. |

## Verification

- 142 active regression tests passed, including pinned Git blob checks for all 508 source files, selector coverage, helper ranges and older editorial links.
- All 58 formatted Arena references compiled under strict C++20 with warnings treated as errors. They passed 1,025 input/output checks, including 174 lesson samples and 851 additional cases. Small-graph checks used independent connectivity, deletion, path, coloring and distance calculations. Long-chain checks used 20,000 vertices.
- GNU C++17 syntax checks accepted 56 of the 58 original files. Both Course Schedule files failed at the two lines described above. An isolated harness compiled the 95 other detected functions and ran 56 behavior probes. These include expected incorrect results so that learners can see where the original and practice behavior differ. The harness skips unsafe input cases for the originals.
- The production TypeScript and Vite build passed. Chromium checked the selected snippets, line links and page widths for all 59 source options on dark desktop at 1440 px and light mobile at 375 px. These browser checks used the built app with simulated guest session and health responses. They did not exercise live OAuth or cloud sync.
- Installation, preflight, backup and repeat installation passed under Node 22.17.1 and 24.24.0 on Linux. Additional checks covered Windows line endings, rejection of edited files and a controlled rollback. Windows itself was not tested.

An older guest Arena test in scripts/production-foundation/foundation.test.mjs still expects duplicate source-query handling in CodingArena.tsx. It also failed on the unchanged 53.3.15 project. It is outside the 142-test count. Lint reported three existing warnings and zero errors, and Vite retained its large-chunk warning.

## Optional local checks

With the project's specified Node version, run the targeted tests again from the project root.

```powershell
node --test scripts/graph-approaches/graph-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

For native checks, use GNU g++ with C++20 support. On Node 22.17.1, insert `--experimental-strip-types` after `node` when manually running commands that load TypeScript. The installer handles this automatically.

```powershell
node scripts/graph-approaches/native-original-check.mjs
node scripts/graph-approaches/native-reference-check.mjs
```
