# DSAverse Milestone 37 — Graphs Part 4: Shortest Path Algorithms

Requires Milestone 36 already installed. Stop the dev server, commit or back up your project, and extract this ZIP into the existing DSAverse root. In PowerShell:

```powershell
node scripts/graphs-shortest-path/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds fifteen lessons: 407 → 422 total practice problems (421 source-linked), 44/58 graph files. All 15 shortest-path files, all seven topological-sort files and all 22 BFS/DFS files are covered. 17/20 fully covered modules. Next: Graphs Part 5, MST & DSU (11 files).

## Added lessons

1. Shortest path in DAG
2. Shortest path in undirected unit-weight graph
3. Dijkstra — priority queue
4. Dijkstra — ordered set
5. Print the shortest path
6. Shortest path in binary matrix
7. Minimum effort path
8. Cheapest flights within K stops
9. Network Delay Time
10. Count shortest paths
11. Minimum multiplications to reach target
12. Bellman–Ford
13. Floyd–Warshall
14. City with fewest neighbors within threshold
15. Minimum-cost grid traversal with parity penalty

All 15 files in DhavalPanchal252/DSA-CPP/18_Graphs/3_Shortest_Path were inspected; exact filenames and Git blob hashes are supplied in source-map.json. The repository itself was not changed. Each lesson includes a statement, precise input/output contract, constraints, three samples, hints, approaches, complexities, dry run, mistakes, starter and self-contained reference program.

## Arena decisions

- Source labels and directions follow the relevant source: most graphs are zero-based; path reconstruction and Network Delay Time are one-based. DAG starts from 0, shortest-path count starts from 0 and ends at n−1. No duplicate graph arcs/edges; Bellman–Ford permits self-loops. Exact constraints are in each contract.
- Distances are 64-bit, not int. INF is a distinct unreachable token in all-distance outputs, so −1 and 10^9 can be legitimate finite distances. Unit-weight BFS, binary maze, flights, network delay, print-path and multiplications use −1 as their failure token. The DAG accepts signed weights, Dijkstra only nonnegative. Bellman–Ford reports NEGATIVE CYCLE only if reachable from its source. Floyd–Warshall input is a matrix using INF for absent edges, zero diagonal, and no negative cycles; output rows use literal | separators.
- Dijkstra heap ignores stale pairs; ordered set erases previous pending pairs. Print shortest path uses positive weights and lexicographically smallest optimal vertex sequence; use destination distances to pick the smallest tight next edge. Positive weights guarantee strictly decreasing remaining distance.
- Binary matrix moves in eight directions (diagonals allowed), counts cells including start, and uses 0=open, 1=blocked. Effort path uses four directions and minimax cost, not sum. The original effort walkthrough's route is corrected.
- Cheapest flights counts up to k+1 flights for k intermediate stops. Use copied Bellman–Ford layers; runtime includes the stop budget, unlike the source's abbreviated O(E) claim. Network Delay Time uses directed edges, returns the maximum shortest distance when every node is reachable.
- Counting shortest paths requires strictly positive weights, counts distinct paths modulo 1,000,000,007 and uses 64-bit cost. Minimum multiplications preserves the original modulus 1000 (not 100000) and safely multiplies before reducing.
- City threshold excludes the city itself (same choice as including it for nonnegative threshold), includes equality, and breaks ties by larger label. Parity-grid state contains position plus current parity; start is odd with cost 1. Every action flips parity. Moving costs the destination row/column product, plus the current cell penalty whenever the movement direction is not preferred. Waiting costs the current cell penalty. Both destination parities are valid.
- Exact-output judging evaluates outputs, not algorithm identity or hidden test performance. Developer fixtures are not hidden judge cases. Complexity descriptions explicitly account for the graph/heap/state as applicable.

## Installer

Validates 15 unique source paths and lesson IDs, verifies required milestone and prior count assertions, appends data in apps/web/src/arena/problems.ts, and updates only central count tests in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. It backs up all modified files in a timestamped sibling folder and restores them if writes fail. Repeat install is a no-op. No prior lesson, UI, dependencies, account or progress state changes.

## Verification

Optional native verification (C++20 compiler, g++ on PATH or set $env:CXX):

```powershell
node scripts/graphs-shortest-path/native-check.mjs
```

45 public samples and 2,413 deterministic extra cases. Covers random weighted graphs, disconnected vertices, signed DAGs, negative cycles including unreachable cycles, zero-weight and expensive edges, different sources, path ties, 20,000-vertex chains and 64-bit distances, path counts beyond 64-bit multiplied across chained diamonds, all binary matrices through 3×3, 200×200 maze/effort grids, repeated/equal multipliers, stop restrictions, threshold ties and parity-state stress. Python expected outputs use all-pairs shortest distances for small graphs, heap/graph traversal for larger inputs, layered flight states and expanded grid graphs; JavaScript independently checks queue label correction, bounded edge-count relaxations, threshold BFS, shortest-path DAG counts using BigInt and explicit parity state graphs.

All 68 reconstructed curriculum/content/ingestion/roadmap tests passed. Verified the 44 graph source links, previous registry byte prefix, repeat-install target hashes, and rejection of a missing predecessor with no target changes.

Limitations: complete local Windows checkout, pnpm lint/build, browser/Vite/WebAssembly runtime and account UI not verified here; run local commands above.

Native verification: 15 starters passed strict C++20 syntax checking; 15 reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 2,458 executions passed.
