# DSAverse Milestone 35 — Graphs Part 2 (BFS/DFS completion)

Requires Milestone 34 installed. Stop the development server, commit or back up local changes, and extract this ZIP into your existing DSAverse project root. In Windows PowerShell:

```powershell
node scripts/graphs-advanced/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds 11 lessons (389 → 400 total practice problems, 399 source-linked). Graphs now has 22/58 source files covered, completing the 22-file BFS/DFS subgroup. There are 17/20 fully covered modules. Next: Graphs Part 3 — Topological Sort (7 source files).

## Included lessons

12. Undirected cycle detection using DFS
13. 01 Matrix (nearest zero)
14. Surrounded Regions
15. Number of Enclaves
16. Number of Distinct Islands
17. Bipartite Graph
18. Directed cycle detection using DFS
19. Course Schedule using DFS
20. Eventual Safe States using DFS
21. Word Ladder I
22. Word Ladder II

All 11 source files in the user's DhavalPanchal252/DSA-CPP/18_Graphs/1_BFS_DFS subgroup numbered 12–22 were inspected; exact paths and Git blob hashes are in source-map.json. Lessons and arena-ready C++20 solutions are independently written. The original repository is unchanged.

## Contracts and decisions

- Undirected graph problems take n m then m edges, zero-based indices, simple graphs (no self-loops or duplicate unordered edges). Directed graphs use ordered pairs, allow self-loops, and prohibit repeated directed arcs. n≤20,000, m≤50,000; valid endpoints. Cycle and bipartite detection check all components.
- Course prerequisites a b mean b→a; the original DFS file has an uncommented pseudocode line, corrected in the arena solution. Empty dependency graph is feasible.
- Directed DFS uses unseen/active/finished states. Safe-state DFS uses four explicit states (unseen/active/safe/unsafe) and checks every outgoing edge. Output safe labels ascending.
- Grid dimensions r,c≤20,000 with r*c≤40,000. Read space-separated cells row-major; either zero dimension denotes empty. All grid adjacency is orthogonal, not diagonal. Matrix/board output uses literal | between rows (EMPTY if no cells).
- 01 Matrix assigns distance -1 to all cells if no zero exists (rather than misleading zeros). Surrounded Regions retains uppercase O/X; Enclaves uses binary 1/0 and counts individual cells; distinct island uses the original L/W alphabet and translation-only equivalence (not rotation/reflection). Canonical sorted coordinate offsets eliminate traversal-order effects.
- Word Ladder input: beginWord endWord, n, then n words of equal lowercase length. Dictionary duplicates are deduplicated. Every new word must be in the dictionary, including the target; if begin=end, the single word is valid even if absent. Word Ladder I counts words, not substitutions; returns 0 for no route. Word Ladder II returns all shortest sequences in lexicographic order separated by literal |, or EMPTY if none. Part II uses a predecessor DAG and enumerates only shortest paths (the source queues whole paths, which can exhaust memory). The contract bounds word length to 8, n≤200, total words across returned shortest paths ≤50,000. Part I bounds L≤10 and n≤2,000.
- Graph/grid references are iterative to support long chains. Word Ladder II backtracking depth is bounded by dictionary size. Complexity accounts for string hashing and output enumeration. The exact-output checker cannot enforce algorithm choice or in-place behavior; extra fixtures are developer checks, not hidden judge cases.

## Installer

Requires Milestone 34 marker, validates the unique 11 source paths and subgroup file numbers, checks duplicates and exact prior counts. Appends lessons to apps/web/src/arena/problems.ts and updates central count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Backs up changed files in a timestamped sibling directory before writing, restores them if a write fails, and repeat install is a no-op. No previous curriculum, UI, account/progress storage, dependencies or paid services are changed.

## Developer verification

Optional native verifier requires compatible C++20 compiler (g++ on PATH or set $env:CXX to its executable):

```powershell
node scripts/graphs-advanced/native-check.mjs
```

33 public samples and 5,857 deterministic extra fixtures. Covers exhaustive simple undirected graphs through four vertices, exhaustive directed graphs through three vertices including self-loops, random DAGs/cyclic graphs and disconnected components, 20,000-node chains, exhaustive small binary grids, 40,000-cell stress cases, no-zero matrices, diagonal/boundary connectivity, translation-only shapes, missing/equal words, duplicate dictionary words, all subsets of the three-letter binary word cube, and a six-dimensional binary word cube with 720 shortest transformations. Python oracle uses terminal elimination, parity union constraints, grid DSU components, two-pass Manhattan distance, and explicit word adjacency with distances from both endpoints. Node verifier independently checks DFS-independent topological counts, bipartite BFS, component-level boundary classification, brute Manhattan distances for small grids, and enumerates shortest paths through an explicit word graph.

All 64 reconstructed curriculum, content, ingestion and roadmap tests passed. Verified full 22-file BFS/DFS coverage, exact previous problems.ts byte prefix, repeat-install target hashes and rejection of missing predecessor before writes.

Limitations: complete local Windows checkout, lint, Vite build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.

Native verification: all 11 starters passed strict C++20 syntax checking; all 11 reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 5,890 native executions passed.
