# DSAverse 54.2.2 — Advanced Algorithm Visualizations

Requires milestone 54.2.1 (Algorithm Studio), Node 22.19+ and the existing project dependencies.

This update adds nine real, deterministic algorithm traces to the existing fourteen, for 23 in total. The Studio has 89 validated presets. The existing interface, sidebar, theme, execution controls, timeline, pause-on-return and tab-local per-algorithm state are preserved.

## What's new

| Trace | Teaching representation |
| --- | --- |
| Merge sort | Range split and temporary left/right buffers with consumption and write indices |
| Three-way quicksort | Pivot, smaller/equal/unclassified/greater partitions and recursive ranges |
| Sorted two sum (two pointers) | Left/right indices, sum, target, eliminated candidates and distinct-index result |
| Sliding window maximum | Window bounds, monotonic deque of indices/values, expired/dominated entries, maxima |
| Subset sums | Choose/skip decisions, current selection, running sum, recently recorded results |
| N-Queens | Actual chessboard, candidate square, conflicting queens, backtracking and last solution preview |
| Min-heap operations | Complete binary tree, level-order heap array, sift-up/down, extracted minima |
| 0/1 knapsack | Item/weight/value headers, capacity columns, skip/take states and dependencies |
| LCS length | Character-prefix table, current cell, diagonal or top/left dependencies |

All nine traces link to real authored lessons. Two sum demonstrates the sorted-array variant of the general Arena problem; min-heap demonstrates insertion and extraction while its linked lesson covers insertion. The comparison screen runs five sorting algorithms with identical input and a shared trace cursor. Counters are logical operations and writes to the main array, not elapsed time; quicksort counts each three-way classification once and merge sort excludes temporary-buffer copies from main-array writes.

## Bounded learning inputs

Small input limits keep step-by-step interaction responsive: sorting/array traces 2–12 values, subset sums 1–6 values, N-Queens sizes 1–6, heap up to 16 commands, knapsack 1–6 items and capacity 0–12, and LCS strings up to 8 ASCII letters/digits each. These are intentionally smaller than Arena problem contracts. N-Queens displays all arrangements (one-based column labels); LCS demonstrates length, not reconstruction. Use the Arena for larger C++ exercises.

## Verification

- 239 project regression tests, including 27 visualization tests.
- Nine new demonstrations tested against independent reference solutions, with seeded arrays, command sequences, exhaustive subset checks, known N-Queens counts, table dependencies and malformed inputs.
- TypeScript/Vite production build and ESLint (pre-existing warnings remain).
- No new application dependencies or database migrations.

Install using the guarded ZIP installer. Open /visualize and choose the new algorithms. Verify a custom input, state after Back or reload, both themes, sorting comparison, and the collapsed sidebar.
