# DSAverse Milestone 33 — Binary Search Trees

Requires Milestone 32 installed. Stop the development server, commit or back up local changes, and extract this ZIP into your existing DSAverse project root. In PowerShell:

```powershell
node scripts/bst/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/bst. Adds 14 lessons (364 → 378 total practice problems, 377 source-linked). Completes all 14 BST source files, making 17/20 fully covered modules. Next: Graphs (58 source files), followed by Dynamic Programming (58) and Advanced Strings (15).

## Included lessons

1. Search in a binary search tree
2. Minimum and maximum
3. Floor
4. Ceiling
5. Insertion
6. Deletion
7. K-th smallest
8. K-th largest
9. Validate strict BST
10. BST lowest common ancestor
11. Build BST from preorder
12. Inorder predecessor and successor
13. Two sum in BST
14. Recover a BST with two swapped keys

All 14 files in DhavalPanchal252/DSA-CPP/17_Binary_Search_Trees were inspected. Exact paths and Git blob hashes are recorded in source-map.json. The original 1_SearchInBST.cpp and 2_MinMaxInBST.cpp are byte-identical; the former is mapped to a genuine independently authored search exercise based on its filename. No upstream code is changed.

## Shared input and output contract

Most lessons take t, followed by exactly t compact breadth-first tokens: the root and then the left/right slots of every non-null parent in queue order. Literal null means a missing link; trailing nulls may be omitted. t=0 or t=1 with null is empty. Values are signed 32-bit integers, including -1, and t≤20,001. Valid compact encodings are assumed. The preorder construction problem instead reads n then n preorder keys, with n≤20,001.

All BST lessons use strict ordering (distinct keys; smaller left, larger right), except validation accepts arbitrary binary trees and recovery accepts a strict BST whose values have either not been changed or had exactly two swapped. This deliberately resolves the original insertion code allowing equal keys on the left while the check-BST code forbids duplicates: insertion ignores a duplicate key. Other preconditions:

- Search prints YES/NO; empty min/max gives NONE NONE.
- Floor/ceiling include equality; predecessor/successor are strictly smaller/larger. Missing values are NONE, not -1.
- Deletion of an absent key leaves the tree unchanged, and a two-child deletion substitutes the inorder successor. For deletion, detached nodes remain in Tree's owning vector until the tree is destroyed; no manual delete and no double free.
- Insert/delete/reconstruction/recovery return canonical compact BFS (null for internal missing slots and no trailing null tokens; EMPTY for a null root), which checks the shape rather than just the inorder sequence.
- Ranks are one-based; ranks ≤0 or above the number of nodes return NONE.
- LCA requires both query keys to exist. Equal query keys are allowed.
- Preorder input is guaranteed valid and distinct. Validation rejects any duplicate and any ancestor-bound violation; it uses 64-bit exclusive bounds to accept signed 32-bit extreme keys.
- Two sum requires distinct nodes and uses a signed 64-bit target and addition.
- Recovery swaps node values, not links, and supports already valid and empty trees.
- All reference algorithms are iterative, so tall/skewed trees are supported. Algorithm complexity excludes input construction and canonical output serialization. The exact-output checker cannot enforce algorithm choice or in-place behavior. Extra fixtures are developer checks, not hidden online judge cases.

## Installer

Requires the Milestone 32 marker. Validates the 14-source manifest, module, uniqueness of paths/IDs, and existing count anchors. Appends to apps/web/src/arena/problems.ts and updates scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Backs up these three files in a timestamped sibling directory before writing, restores them if writing fails, and makes a repeat install a no-op. No preceding lesson content, UI, accounts, progress storage, dependencies or paid services are changed.

## Developer verification

Optional native verifier requires a compatible C++20 compiler (g++ on PATH or set $env:CXX to its executable).

```powershell
node scripts/bst/native-check.mjs
```

42 public samples plus 6,061 deterministic extra fixtures. Includes every shape of BST through six nodes, random trees, signed extreme keys, empty and sparse encodings, exact/missing queries, invalid ranks, duplicate insertion, leaf/root/one-child/two-child deletion, invalid ordering and duplicates in validation, adjacent/nonadjacent swapped nodes, large targets, 10,000-node skewed trees, and complete trees up to 20,001 nodes. Python oracle uses inorder sorted-array queries, structural tree models, parent paths and sorted recovery; Node verification independently checks range propagation, sorted-order queries, structural mutation, and bound-driven preorder construction.

All 60 reconstructed registry, content, ingestion and roadmap regression tests passed. Verified exact prior problems.ts byte prefix, repeat install preserving all three hashes, and missing predecessor rejection before editing.

Limitations: the complete local Windows checkout, lint, Vite build, browser/WebAssembly runner and account UI were not verified here. Run the local commands above.

Native verification: all 14 starters passed strict C++20 syntax checking; all 14 reference solutions compiled with -Wall -Wextra -Werror -pedantic-errors. All 6,103 native executions passed.
