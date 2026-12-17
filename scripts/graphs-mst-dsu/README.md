# DSAverse Milestone 38 — Graphs Part 5: MST & DSU

Requires Milestone 37 installed. Stop the development server, commit or back up the project, and extract the ZIP into the existing DSAverse project root. Windows PowerShell:

```powershell
node scripts/graphs-mst-dsu/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds eleven lessons: 422 → 433 practice-ready problems (432 source-linked); 55/58 graph files covered. All 11 MST/DSU, 15 shortest path, seven topological sort and 22 BFS/DFS files are now covered. 17/20 fully covered modules. Next: Graphs Part 6, other algorithms (Kosaraju, bridges, articulation points).

## New lessons

1. Minimum spanning tree — Prim
2. Disjoint set union by rank
3. Disjoint set union by size
4. Minimum spanning tree — Kruskal
5. Number of provinces — DSU
6. Minimum operations to make network connected
7. Accounts merge
8. Number of Islands II
9. Making a large island
10. Most stones removed
11. Swim in rising water

All 11 source files at DhavalPanchal252/DSA-CPP/18_Graphs/4_MST_DSU were inspected; original paths and Git blob hashes are recorded in source-map.json. The upstream repository is unchanged. Every lesson includes an input/output contract, three public samples, hints, multiple approaches and complexity analysis, dry run, common mistakes, C++ starter, and self-contained reference solution.

## Arena decisions

- MST graphs are zero-based and undirected. Distinct edges, no self-loops, signed weights allowed. Both Prim and Kruskal return a 64-bit total or IMPOSSIBLE if disconnected, not an unspecified choice of spanning tree edges (or a partial forest weight). Prim compares edge weights, not source distance; Kruskal accepts only successful unions. One-vertex MST is zero.
- DSU lessons use zero-based elements and U (union), Q (same component), and, for the size lesson, S (component size). Query outputs are space-separated in order; EMPTY if no query. Root IDs are intentionally not graded because legitimate equal-rank/size tie choices vary. Both implementations compress paths; rank changes only when equal-rank roots merge, size updates the surviving root only. Repeated and self-unions are idempotent.
- Provinces input uses a symmetric binary matrix with diagonal ones; n=0 allowed. Network reconnect moves redundant cables and reports -1 if spares cannot bridge the components. Components minus one is necessary and sufficient when enough spares exist.
- Accounts merge uses case-sensitive tokens; at least one email per account, consistent owner names within every connected component. Identical names alone do not merge records. Deduplicate and sort emails, sort complete rows lexicographically, separate rows with literal |; EMPTY for no accounts.
- Islands II starts with all water, activates one cell per action, uses four-neighbor adjacency, and returns one count per action, including repeated activations. Large island uses at most one flip; deduplicate neighboring island roots with at most four neighbors, and preserve the largest existing island when all cells are land.
- Stones: coordinate compression rather than arrays indexed by maximum row/column. Row and column nodes belong to disjoint namespaces. Count only used components. Each nonempty group of stones must retain one stone (and a spanning-tree leaf-removal order removes all others).
- Swim: sorted cell activation with endpoint-active checks, allowing equal elevations. The water level is a maximum along the path, including endpoints, not a sum.
- Exact output grading does not enforce use of a specific algorithm or hidden test performance; developer cases are not hidden judge cases.

## Installer behavior

Validates 11 unique mappings, predecessor milestone marker, duplicate IDs/source links and exact central count anchors. Appends to apps/web/src/arena/problems.ts while updating only central count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Before writing it makes a timestamped backup of all three files in a sibling directory; restores files if a write fails. Repeat install is a no-op. Does not change previous lessons, UI, account state, progress storage, dependencies or paid services.

## Verification

Optional C++20 verifier, with g++ on PATH or set $env:CXX to the appropriate compatible compiler:

```powershell
node scripts/graphs-mst-dsu/native-check.mjs
```

33 samples plus 2,470 deterministic extra fixtures. Includes exhaustive simple graphs up to four vertices with signed/tied weights, brute enumeration of small MSTs, randomized DSU unions/connectivity/size queries, 20,000-vertex signed high-weight spanning paths and disconnected counterparts, 100,000-element DSU and network chains, 500×500 province matrix, 10,000 linked email records, repeated activations, exhaustive binary grids through 3×3, 200×200 island and elevation grids, sparse 10^9 coordinates and 20,000 stones. Independent checks use small spanning-tree subset enumeration and heap MST in Python, Boruvka in JS, component traversal/labeling, explicit membership, sparse bipartite traversal, and binary-search reachability for rising water.

All 70 reconstructed curriculum, ingestion, problem-content and roadmap regression tests passed. Previous registry byte prefix, exact 55 graph mappings, repeat-install target hashes and missing-predecessor rejection with no writes were verified.

Limitations: full local Windows checkout, pnpm lint/build, browser/Vite/WebAssembly runtime and account UI not verified here. Run the local commands above.

Native verification: all 11 starters passed strict C++20 syntax checking; all 11 reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 2,503 native executions passed.
