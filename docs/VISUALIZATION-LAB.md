# DSAverse — Milestone 4: Algorithm Visualization Lab

Requires milestones 1–3. This patch replaces `apps/web/src/App.tsx` from milestone 3 and adds the `visual` directory, tests and this document. It does not modify `arena/editor.ts`, the compiler assets, backend, source catalog or package manifests. If you customized App.tsx, merge rather than overwrite your changes.

## Install (Windows PowerShell)

Stop running servers. Back up App.tsx and commit reviewed changes. From `D:\DSAverse`:

```powershell
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Visualization_Milestone_4.zip" -DestinationPath D:\DSAverse -Force
node --experimental-strip-types --test scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Open http://localhost:5173/visualize. No new dependencies.

## Features

14 curated traces, 8 categories, custom input, input validation, play/pause, replay, reset, next/previous, scrubber, three playback speeds, state and operation counters, synchronized pseudocode and comparison of bubble/selection/insertion sort. Links from relevant module pages. Existing compact bubble visualizer on home page remains unchanged. The selected lab is represented in URL query parameters.

## Example URLs and inputs

| algorithm | input | expected result |
| --- | --- | --- |
| bubble | 5,2,-3,8,2 | -3, 2, 2, 5, 8 |
| selection | 5,2,-3,8,2 | -3, 2, 2, 5, 8 |
| insertion | 5,2,-3,8,2 | -3, 2, 2, 5, 8 |
| binary | 2,5,9,14;9 | 2 |
| stack | +4,+7,-,+2 | 4, 2 |
| queue | +4,+7,-,+2 | 7, 2 |
| list | +4,+7,+9,-7,+2 | 2, 9, 4 |
| factorial | 5 | 120 |
| preorder | 8,4,12,2,6,10,14 | 8, 4, 2, 6, 12, 10, 14 |
| inorder | 8,4,12,2,6,10,14 | 2, 4, 6, 8, 10, 12, 14 |
| bfs | 4;0-1,0-2,1-3;0 | 0, 1, 2, 3 |
| dfs | 4;0-1,0-2,1-3;0 | 0, 1, 3, 2 |
| dijkstra | 4;0-1:4,0-2:1,2-1:2,1-3:3;0 | 0, 3, 1, 6 |
| fib | 10 | 55 |

Use `/visualize?algorithm=<algorithm>` or `/visualize?algorithm=battle`.

## Scope and caveats

- This is a deterministic TypeScript trace engine, not a debugger for arbitrary C++ programs. Pseudocode is curated. Complexity applies to the illustrated algorithm, not the JS visualization implementation.
- Graphs: undirected simple graphs, up to 8 vertices, nonnegative integer edge weights, deterministic ascending neighbor order; traversal is of the reachable component. Dijkstra uses a linear minimum scan; no priority queue yet. Trees are complete shapes filled level by level; no missing internal nodes. Linked list supports prepend and delete-first-match; no drag and drop or arbitrary node insertion.
- Sorting comparison uses key comparisons and array writes (two writes per swap). Trace steps and elapsed animation time are not comparable execution benchmarks.
- Queue/linked-list trace arrays model state, not underlying pointer-level performance. Non-sorting counters are illustrative logical operations and state updates, not exhaustive instruction counts.
- Merge/quick sort, AVL rotations, heaps, graph editing by drag/drop, arbitrary recursive execution, multidimensional DP and C++ line-level tracing are future work.
- All 9 Node test suites passed; engine strict TypeScript check and TS/TSX syntax transpilation passed. Full dependency-aware frontend build, lint, and browser interaction tests must be run on the actual project. No new services required.
