# DSAverse Milestone 34 — Graphs Part 1

Requires Milestone 33 installed. Stop the development server, commit or back up local changes, and extract this ZIP into the existing DSAverse project root. In PowerShell:

```powershell
node scripts/graphs/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds 11 lessons (378 → 389 total practice problems, 388 source-linked). Graphs now has 11/58 source files covered. The BFS/DFS subgroup has 22 files; this patch covers files 1–11, and Part 2 will cover files 12–22. There remain 17/20 fully covered modules.

## Included lessons

1. Adjacency matrix
2. Adjacency list
3. Breadth-first traversal
4. Depth-first traversal
5. Connected components
6. Number of provinces
7. Number of islands using DFS
8. Number of islands using BFS
9. Flood fill
10. Rotten oranges (multi-source BFS)
11. Undirected cycle detection using BFS

All 11 corresponding files in the user's DhavalPanchal252/DSA-CPP/18_Graphs/1_BFS_DFS folder were inspected. Exact source paths and Git blob hashes are in source-map.json. All lessons and arena-compatible references are independently authored; the original GitHub repository was not modified.

## Input and output conventions

- Edge-list problems read n m, then m pairs. Graphs are undirected and simple: valid endpoints, no self-loops, no duplicate unordered edges. n≤20,000 and m≤50,000, except the adjacency matrix caps n at 100 to bound output. Empty graph is n=m=0.
- Adjacency matrix/list preserve the original source's one-based vertex labels; all later edge-list tasks use zero-based labels. Adjacency lists retain original edge-input order and include isolated rows using EMPTY.
- BFS/DFS start at vertex 0 and traverse its reachable component only. Connected components scan vertices ascending, then use DFS in input-neighbor order; components and matrix/grid rows are separated by the literal | so the whitespace-normalized checker preserves grouping. Empty sequence is EMPTY.
- Provinces accepts a symmetric binary adjacency matrix with 1 on its diagonal (n≤500). Reference traversal directly scans rows instead of duplicating edges from both halves of the matrix.
- Grid tasks read r c then r*c integer cells in row-major order. Dimensions may be zero unless specified; each is at most 20,000 and total cells at most 40,000. Four-neighbor connectivity excludes diagonals. Island grids contain only 0 and 1. Flood fill has positive dimensions, a valid zero-based start coordinate and signed 32-bit colors; same-color replacement returns unchanged input. Rotten oranges allows 0 (empty), 1 (fresh), 2 (rotten); all initial rotten cells spread simultaneously, -1 if unreachable fresh remains, 0 if no fresh cells initially.
- Undirected cycle detection checks every component using BFS parent tracking. The simple-graph guarantee fixes the cycle definition.
- DFS graph traversal uses explicit cursor frames; grid DFS uses a stack instead of deep recursion. The standard vector<vector<int>> replaces source variable-length array declarations. Complexity excludes stored graph input and output as documented.
- The exact-output checker does not enforce use of BFS vs DFS or complexity guarantees. Extra fixtures are developer tests, not hidden online-judge cases.

## Installer

Validates the Milestone 33 marker, exact 11 source paths/unique IDs, and original count anchors. Appends lessons to apps/web/src/arena/problems.ts and updates count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Backs up these three files in a timestamped sibling directory, restores them if writing fails, and is a no-op on repeat installation. No preceding lesson content, UI, accounts, progress storage, dependencies or paid services are changed.

## Developer verification

Optional native verifier needs a compatible C++20 compiler, e.g. g++ on PATH (or set $env:CXX to its executable):

```powershell
node scripts/graphs/native-check.mjs
```

33 public samples and 4,208 deterministic extra cases. Includes exhaustive simple graph edge sets through four vertices, randomized edge orientations/order, dense, sparse, disconnected and isolated graphs, forests, cycles, empty matrices/grids, exhaustive binary grids through 3x3 and ternary through 2x3, diagonal island contact, flood fill same color and signed extremes, multiple propagation sources, unreachable fresh oranges, 20,000-vertex chains and 40,000-cell grids. Python generated expected values with independent structural traversal, disjoint-set component counting, fill components and simultaneous rotting rounds for small grids. Node verification checks independent frontier/stack traversals, component counts, DSU, and distance propagation.

All 62 reconstructed curriculum, registry, ingestion and roadmap tests passed. Exact earlier problems.ts byte prefix preserved; repeat installation left three target hashes unchanged; missing predecessor rejected before editing.

Limitations: full local Windows checkout, lint, Vite build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.

Native verification: all 11 starters passed strict C++20 syntax checking; all 11 reference solutions compiled with -Wall -Wextra -Werror -pedantic-errors. All 4,241 native executions passed.
