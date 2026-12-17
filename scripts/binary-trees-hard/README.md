# DSAverse Milestone 32 — Binary Trees Part 3: Hard Problems

Requires Milestone 31 installed. Stop the development server, commit or back up local changes, and extract the ZIP into your existing DSAverse project root. In PowerShell:

```powershell
node scripts/binary-trees-hard/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/binary-trees. Adds 15 lessons (349 → 364 total practice problems, 363 source-linked). Completes all 35 Binary Trees sources, making 16/20 fully covered modules. Next module: Binary Search Trees.

## Included lessons

1. All root-to-leaf paths
2. Lowest common ancestor
3. Maximum width of a binary tree
4. Check children sum property
5. Convert tree to children sum property
6. Nodes at distance K
7. Time to spread across a binary tree
8. Count nodes in a complete binary tree
9. Construct from preorder and inorder
10. Construct from inorder and postorder
11. DFS serialize/deserialize
12. BFS serialize/deserialize
13. Morris inorder traversal
14. Morris preorder traversal
15. Flatten binary tree into a linked list

All 15 original files in DhavalPanchal252/DSA-CPP/16_Binary_Trees/3_HardProblems were inspected. Exact paths and blob hashes are recorded in source-map.json. Arena lessons and C++20 solutions are independently written; no original repository changes.

## Input and output decisions

Most lessons use the shared compact breadth-first input: token count t, then exactly t tokens (root, then left and right child slots of each non-null parent). Use null for missing children, allow omitted trailing nulls, and represent an empty tree by t=0 or t=1 with null. Inputs are assumed valid; the parser does not diagnose out-of-contract encodings. Signed 32-bit values, including -1 and duplicates, are supported unless noted. The token limit is 20,001, except root-to-leaf paths use 601 to bound potentially quadratic output. The Tree object owns nodes through unique_ptr; links are non-owning.

- Node selection uses zero-based indices of **non-null** nodes in left-first BFS order; duplicate values never identify nodes by themselves. Invalid indices return NONE (LCA), EMPTY (distance K), or -1 (spread time).
- Maximum width includes gaps between first and last existing nodes; height is capped at 60 nodes so unsigned 64-bit positions and widths are exact. A sparse height-60 test has width 2^59.
- Children sum compares immediate children using 64-bit arithmetic. Conversion accepts only nonnegative input values and follows the exact deterministic entry/exit rule from the source: when the child sum is too low, set each existing child to the parent value, then recompute parents after children. It uses 64-bit node values and outputs inorder.
- Distance K outputs BFS discovery order, with neighbor priority left, right, parent. Spread time is graph eccentricity from the start, measured in edges/time units.
- Count complete trees assumes a complete tree; the optimized O(log² n) counting algorithm excludes the O(n) time to read/build the input tree.
- Reconstruction accepts distinct values and consistent traversal arrays (n≤10,000), in preorder/inorder or inorder/postorder order respectively. It outputs canonical compact BFS, with null for internal missing links and trailing nulls removed.
- DFS and BFS codecs emit every null slot as # (space separated, including # for an empty tree), then |, then the canonical compact BFS of the decoded tree. Both actually reconstruct a separate tree.
- Morris traversals output their value sequence followed by | and restored canonical tree, allowing structure restoration to be checked as well as order.
- Flatten rewires the existing nodes and outputs the right-chain values. The reference asserts all left links are null and the chain has the original node count.
- Empty lists/trees use EMPTY where specified. The shared token-based output checker cannot enforce in-place updates or use of a particular algorithm or complexity. Extra fixtures are developer checks, not hidden online judge cases.

## Installer

Validates predecessor marker, 15-source manifest and exact subgroup, duplicates, and count anchors. Appends lessons to apps/web/src/arena/problems.ts and updates central count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Backs up these three files in a timestamped sibling directory before writing and restores them if a write fails. Repeat install is a no-op. No existing lesson content, UI, accounts, progress storage, dependencies or paid services are changed.

## Developer verification

Optional native verifier requires C++20 compiler, e.g. g++ on PATH (or set $env:CXX to its executable).

```powershell
node scripts/binary-trees-hard/native-check.mjs
```

45 public samples plus 4,844 deterministic extra cases. Fixtures include all binary tree shapes through six nodes, random shapes, null encoding variants, duplicate and extreme values, invalid indices and distance bounds, overflowing 32-bit sums, maximum-width sparse cases, 10,000-node left/right chains, and complete trees up to 20,001 nodes. Python generated fixture outputs using independent structural paths, DFS and coordinate oracles; Node tests independently validate traversal signatures, parent paths, interval-free reconstruction and BigInt positional width. Input fixtures are filtered by each problem's bounds.

All 58 reconstructed content, curriculum, ingestion and roadmap regression tests passed. Exact previous problems.ts prefix preserved, repeat install unchanged, and invalid predecessor rejected before editing.

Limitations: the complete local Windows checkout, lint, Vite build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.

Native verification: all 15 starters passed strict C++20 syntax checking; all 15 reference solutions compiled with -Wall -Wextra -Werror -pedantic-errors. All 4,889 native executions passed.
