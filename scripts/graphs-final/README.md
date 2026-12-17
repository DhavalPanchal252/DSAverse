# DSAverse Milestone 39 — Graphs Part 6 (Final)

Requires Milestone 38 installed. Stop the dev server, commit or back up local changes, and extract the ZIP into your existing DSAverse project root. Windows PowerShell:

```powershell
node scripts/graphs-final/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds three lessons: 433 → 436 practice-ready problems, 435 source-linked. All 58 graph source files now map to distinct practice-ready exercises, completing the Graphs module (58/58). 18 of 20 full modules are covered. Remaining: 58 Dynamic Programming and 15 Advanced Strings sources. Next: Dynamic Programming Part 1.

## Added lessons

1. Kosaraju's algorithm — strongly connected components (SCC)
2. Bridges in undirected graphs using low-link DFS
3. Articulation points in undirected graphs using low-link DFS

All three source files at DhavalPanchal252/DSA-CPP/18_Graphs/5_Other_Algo were inspected; exact paths and Git blob hashes are stored in source-map.json. The 58-file manifest in all-graph-source-map.json supplies the exact Graphs repository paths and SHA values from source inventory. Original files are not modified. Includes statements, constraints, three examples each, two approaches and complexities, hints, dry runs, mistakes, starter code and complete portable C++20 reference solutions.

## Contract decisions and source adaptations

- All three graphs accept n=0 (with no edges), zero-based labels, n≤20,000 and m≤50,000. SCC input is directed with distinct arcs and self-loops permitted; a singleton is always an SCC. Both DFS passes are iterative, with finish-on-exit behavior and reversed edges. Output is the number of SCCs.
- For bridges and cut vertices, each undirected input pair denotes its own edge occurrence; parallel edges and self-loops are permitted. Adjacency uses edge IDs, so only the entering edge is skipped. Low-link state is updated with the discovery time of a visited neighbor, not that neighbor's low value. Traverse the entire DFS forest. The original bridge file works from root 0 only and uses low[v] on visited neighbors; the reference corrects both. Explicit DFS stack frames handle long chains.
- Bridge is an edge whose deletion increases component count; strict low[child]>tin[parent]. Output each pair ordered by endpoint, sort pairs lexicographically and use literal | separator; EMPTY means no bridges. Output sorting adds O(b log(b+1)) time for b bridges.
- Cut vertex deletion removes all incident edges. A nonroot parent qualifies if a child has low[child]>=tin[parent]; DFS root qualifies only with at least two actual DFS children. Output sorted vertex labels, or -1 if no cuts, consistent with the source.
- Exact-output arena grading cannot enforce an algorithm choice or hidden performance tests. Additional cases are developer verification fixtures, not hidden judge cases.

## Complete Graphs coverage

| Group | Mapped |
|---|---:|
| BFS/DFS | 22/22 |
| Topological Sort | 7/7 |
| Shortest Path | 15/15 |
| MST/DSU | 11/11 |
| Other Algorithms | 3/3 |
| Total | 58/58 |

## Installer

Checks exactly three distinct source paths and lesson IDs, prior milestone marker, duplicate source/ID and exact central count assertions. Appends new content to apps/web/src/arena/problems.ts and changes only counts in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Creates timestamped sibling backups for all three files before writing and restores them if a write fails. Repeat install is a no-op. No previous lesson, UI, progress storage, authentication, dependency or paid service changes.

## Verification

Optional native verifier with a C++20-compatible g++ on PATH (or set $env:CXX):

```powershell
node scripts/graphs-final/native-check.mjs
```

Nine public samples and 3,269 deterministic extra cases include exhaustive unique directed graphs with up to three vertices including loops, exhaustive simple undirected graphs up to five vertices, randomized directed and undirected multigraphs, disconnected components, repeated edges, loops, empty graphs, 20,000-vertex chains, cycles and stars, double-edge chains, and 50,000-edge cycle-plus-chords stress graphs. The Python oracle uses reachability for SCCs and explicit individual edge/vertex deletion for small graphs; large structures have analytically known results. JS verification independently uses transitive closure, reversed-pass event-stack SCCs, explicit removal/recount, and low-link reduction for large graphs.

All 72 reconstructed curriculum, ingestion, content and roadmap tests passed, including exact 58-path Graphs coverage and 58 ready Graphs roadmap rows using the original source manifest. Verified previous registry byte prefix, repeat-install target hashes, and rejection of missing predecessor without changing targets.

Native verification: all 3 starters passed strict C++20 syntax checking; all 3 reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 3,278 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, Vite browser/WebAssembly runtime and account UI not verified here; run the local commands above.
