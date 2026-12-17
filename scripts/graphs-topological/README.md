# DSAverse Milestone 36 — Graphs Part 3 (Topological Sort)

Requires Milestone 35 already installed. Stop the dev server, commit or back up your project, and extract this ZIP into your existing DSAverse project root. In Windows PowerShell:

```powershell
node scripts/graphs-topological/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/graphs. Adds seven complete lessons: 400 → 407 practice-ready problems, 406 source-linked. Graphs now has 29/58 source files covered, including all 22 BFS/DFS files and all seven Topological Sort files. There are 17/20 fully covered modules. Next: Graphs Part 4 — Shortest Paths.

## Lessons

1. Topological sort using DFS
2. Topological sort using Kahn's algorithm
3. Directed graph cycle detection using BFS
4. Course Schedule — Kahn's algorithm
5. Course Schedule II — course ordering
6. Eventual Safe States — reverse topological sort
7. Alien Dictionary

All seven original files in DhavalPanchal252/DSA-CPP/18_Graphs/2_Toplogical_sort were inspected; exact paths and Git blob hashes are provided in source-map.json. The original repository was not modified. Each lesson includes an arena contract, three public examples, hints, two approaches with complexities, a walkthrough, pitfalls, self-contained starter and compilable reference program.

## Contracts and adaptations

- Directed graph input is n m followed by m directed edges, with zero-based labels, self-loops allowed and no parallel arcs. n≤20,000, m≤50,000. For course prerequisites a b means b→a.
- DFS topological ordering is deterministic: ascending root labels, neighbors in input order, reverse finish order. Explicit frames avoid recursive stack exhaustion. A gray/active edge rejects cycles (the original assumes a DAG).
- Kahn ordering and Course Schedule II return the lexicographically smallest feasible order, using a min-heap rather than the original FIFO queue. Each output position takes the smallest ready label: any valid order must use a ready vertex, and removing such a vertex preserves the feasibility of the remaining DAG. Time includes O(n log(n+1)) heap work. Cycle testing and course feasibility use a FIFO queue and linear-time processed-count checks. The absence of any order is IMPOSSIBLE, the empty graph's valid empty order is EMPTY.
- The original Course Schedule file contains uncommented pseudocode in its DFS alternative; the arena implements the intended BFS method without changing the upstream file.
- Reverse safe-state elimination uses original outdegrees, starts from terminals and releases predecessors only after every remaining outgoing edge is proven safe. Final ascending scan avoids sorting overhead. EMPTY denotes no safe vertices.
- Alien Dictionary reads n nonempty lowercase words in claimed order. Only distinct appearing letters are included, consistent with the source; unseen letters are never invented. It uses only the first mismatch of adjacent words, deduplicates edges, rejects longer-before-prefix input and cyclic constraints, and uses a min-heap to choose the lexicographically smallest permissible alphabet. Invalid dictionaries produce IMPOSSIBLE; an empty dictionary produces EMPTY. Bound: n≤10,000, each word length≤100 and total characters≤100,000.
- Space complexities for graph order methods exclude input adjacency storage and output unless otherwise specified. The judge is exact token output, not an algorithm-enforcement or hidden-test system; additional fixtures are developer verification only.

## Installer behavior

Validates the seven ordered source links, prior milestone marker, duplicate IDs and mappings, and expected central count assertions. Appends content to apps/web/src/arena/problems.ts; updates counts in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Backs up changed files in a timestamped sibling directory before writing; rolls files back if a write fails. A repeat install exits without changes. No UI, dependency, user progress, authentication or paid service changes.

## Developer verification

Optional native verifier requires a C++20 compiler (g++ on PATH, or set $env:CXX to a compatible executable).

```powershell
node scripts/graphs-topological/native-check.mjs
```

21 public samples and 4,530 extra fixtures: exhaustive directed graphs with up to three vertices including self-loops, seeded random DAGs and directed cyclic graphs, disconnected vertices, long 20,000-vertex chains and cycles, a 50,000-edge DAG, repeated words, reversed prefixes, duplicate letter constraints, isolated letters, contradictory order and large dictionary stress input. JavaScript independent oracle uses DFS event stack, segment-tree minimum selection, transitive closure for small safe-state cases, reverse elimination for large cases, and brute-force letter permutation checks for small alphabets.

All 66 reconstructed curriculum/content/ingestion/roadmap tests passed. Verified exact previous problems.ts byte prefix, repeat-install target hashes, and no writes when required predecessor is missing.

Limitations: the complete local Windows checkout, pnpm lint/build, Vite browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.

Native verification: all seven starters passed strict C++20 syntax checking; all seven reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 4,551 native executions passed.
