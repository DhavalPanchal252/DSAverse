# DSAverse — Milestone 53.3.15: Binary Search Trees

Incremental update for 53.3.14 (Binary Trees). Stop development servers before applying. The original pinned C++ files and independent Arena reference solution bodies remain unchanged. No new dependencies, backend changes, migrations, theme redesign, problem IDs or progress reset.

## Coverage

- All 14 Binary Search Trees lessons: 20 selectable original source approaches, 10 required helpers, and four related utilities (all 34 detected non-driver functions).
- Cumulative: 476 reviewed original source options across 280 lessons (55.0% of 509 curriculum entries). All 509 entries and 508 pinned original files remain.
- Exact GitHub ranges, meaningful steps, algorithm reasoning, time/space derivations, input assumptions, raw ownership, source limitations and independent references.
- Source mismatch handling: related-only original approaches are displayed after real authored solutions. This is used for BST Search, whose pinned source is identical to MinMaxInBST.cpp and has no search-by-key function. Actual iterative search is the default and both older reference deep links remain valid. The related original extrema functions are available, explicitly labeled; no substitute source or fake GitHub code is supplied.

## Representative source findings

| Lesson | Review |
|---|---|
| Search | The original file contains findMin/findMax, not key search. Retain the correct independent search reference as default. |
| Minimum/maximum | Walk one extreme spine, O(h); source functions each return one extreme. Empty root dereferences null even though the loop is guarded. |
| Floor/ceiling | Track the best admissible candidate, O(h) and O(1) workspace. Original's −1 sentinel is ambiguous because −1 is a legal key. Arena uses NONE for absence. |
| Insert | Source places equality on the left and inserts a duplicate; strict BST practice treats duplicate keys as no-ops. Caller must capture root and own new allocation. |
| Delete | Recursive successor-based deletion, O(h) time and recursion. Source frees a raw node; the returned root must be adopted, and old pointers to the freed node become invalid. |
| Kth smallest | Recursive shared counter stops only its matching stack frame, not all ancestors. Morris records the answer and completes the walk to remove every temporary thread; O(n) time, O(1) traversal workspace. |
| Kth largest | Count + n−k+1 conversion vs reverse inorder. The source comment claims O(h+k) for reverse inorder, but it does not propagate termination, so worst-case O(n), including for small k. Invalid rank and −1 sentinel caveats remain visible. |
| Validate | Exclusive ancestor bounds are long long so INT_MIN and INT_MAX keys are allowed while duplicates are rejected. Recursive source and iterative practice reference remain distinct. |
| LCA | Recursive and iterative split-point methods. Source assumes both target pointers exist; membership is not checked, so an absent value can still return a split point. Arena explicitly validates keys first. |
| BST from preorder | Linear upper-bound method vs sort-inorder/reconstruct method. Upper-bound method assumes valid distinct preorder; it does not verify a lower bound on arbitrary input. Sort + hash map method is O(n log n) expected, with collision-sensitive worst case. Raw node allocations and shared verification printer are identified. |
| Strict predecessor/successor | One query path plus two optional extreme-spine walks on equality. Explicitly distinguish missing from legitimate −1. |
| Two sum | Inorder array + two pointers; source int sum and target cannot handle all valid wide arithmetic. Empty size()-1 narrows an unsigned value. Reference casts before addition and uses a wide target. |
| Recover | Adjacent/nonadjacent inversions; swaps values not links, assumes exactly two swapped values or unchanged. Source depends on four global pointers declared outside the selected snippets (inspect full original file) and leaks its newly allocated INT_MIN sentinel every call. The iterative reference has local state and no sentinel allocation. |

BST height h can equal n without balancing. Recursion stack risk on long chains is explained separately from output/storage requirements. Original native checks intentionally skip null dereferences, signed overflow and implementation-defined narrowing. Source limitations are documented, not silently changed.

## Install (Windows PowerShell)

Download ZIP to Downloads, then:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Binary_Search_Trees_Approach_Review_Milestone_53_3_15.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/bst-approaches/install.mjs
pnpm dev
```

The installer verifies the unchanged previous milestone, source bundle, and payload with hashes; refuses unexpected local changes before writing; creates a dated sibling backup and is idempotent. User progress and account data are not reset.

## Review locally

- http://localhost:5173/problem/bst-search?tab=solution — real reference is default; two related source options remain available.
- http://localhost:5173/problem/bst-insert?tab=solution — strict insertion vs source duplicate policy.
- http://localhost:5173/problem/bst-kth-smallest?tab=solution — recursive and Morris variants.
- http://localhost:5173/problem/bst-kth-largest?tab=solution — actual worst-case complexity.
- http://localhost:5173/problem/bst-lca?tab=solution — recursive and iterative source plus validated reference.
- http://localhost:5173/problem/bst-from-preorder?tab=solution — bound and reconstruction methods.
- http://localhost:5173/problem/bst-recover?tab=solution — inversion repair and global ownership.

Check both themes, responsive layout, source snippets and GitHub links locally.

```powershell
node --test scripts/bst-approaches/bst-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

Optional GNU g++ native checks:

```powershell
node scripts/bst-approaches/native-original-check.mjs
node scripts/bst-approaches/native-reference-check.mjs
```

## Validation

- 137 active regression tests passed, preserving all 508 pinned original file hashes. The previously documented unrelated legacy Arena assertion under scripts/production-foundation remains excluded and unchanged.
- GNU C++17 compiled all 34 detected original functions and passed 27 defined-behavior observations, including duplicate insertion, ambiguous sentinels, caller-frame continuation after hitting rank, source LCA without membership validation, and Morris restoration.
- All 14 formatted reference solutions compiled under strict C++20 warnings-as-errors and passed 973 valid-input checks (42 authored samples + 931 additional deterministic cases). Independent sorted-array, DFS path, exhaustive pair enumeration, tree construction/shape and sorted inorder repair oracles were used; 10,001-node skewed trees and 20,001-key preorder were checked. Tests are not an exhaustive proof.
- Clean installation, rerun/no-op, unexpected-local-edit refusal, and all 10 post-install targeted tests passed.
- Frontend TypeScript/Vite build passed. Lint had no errors and three pre-existing warnings (catalog-model regex, Workspace mixed exports, LessonPage state effect); Vite's large-bundle warning remains.
- Live browser verification in both themes remains pending (previous local Chromium executable could not launch).
