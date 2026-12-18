# DSAverse 54.2.1 — Algorithm Studio

Requires milestone 54.1.6 (Compact Workspace Navigation Rail), Node 22.19+ and the existing dependencies.

Algorithm Studio replaces the earlier Algorithm lab at `/visualize`. The existing DSAverse shell, theme, authentication, progress, Roadmap and Arena functionality remain intact.

## Explore

- Use the searchable algorithm picker to choose any of the 14 existing demonstrations. The large canvas replaces the permanent algorithm menu.
- Apply custom input, select from 49 validated presets across the demonstrations (including default examples), or shuffle a sorting input.
- Step forward/back, jump to the start/end, play/pause, change speed and seek using the scrubber or execution timeline. On a focused canvas, use Space and arrow keys.
- Follow the active pseudocode line, real execution variables and operation/write counts. The visualization supports signed sorting bars, binary search bounds, stack/queue/list, recursion, tree and graph traversals, shortest paths and dynamic programming.
- Compare bubble, selection and insertion sort with identical data and a shared trace cursor. Counters describe the curated operations, not wall-clock timing or a runtime benchmark.
- Open the related authored lesson or Arena problem. Mapped lessons also link back to the studio. The Dijkstra visualization uses a simple scan-based variant; its linked Arena problem teaches a heap variant.

Applied input, unfinished edits, step and speed are saved in the current browser tab, separately per algorithm and comparison. Returning from a lesson, browser Back or refresh restores that state paused. This is session storage, not cross-device cloud synchronization. Invalid inputs do not replace the current valid trace.

## Validation

- TypeScript / Vite production build and ESLint (existing warnings remain).
- Existing engine / navigation / content regression suites and new Studio tests.
- 49 preset traces checked for compatibility with the previous engine's frames and results.
- Browser checks for all 14 visualizations, input validation, playback, timeline, persistence, reciprocal lesson links, comparison, navigation rail, themes and responsive layouts at 1440, 1024, 390 and 320 px.

The Studio is a curated interactive learning tool. It does not execute or debug arbitrary user-authored C++; use the Arena for code execution. No dependency installation or database migration is introduced.

## Local testing

```powershell
pnpm build
pnpm lint
pnpm dev
```

Open `http://localhost:5173/visualize`. Try signed numbers in bubble sort, an absent binary search target, a disconnected graph, the comparison view and the collapsed navigation rail.
