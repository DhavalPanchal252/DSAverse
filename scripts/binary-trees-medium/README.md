# DSAverse Milestone 31 — Binary Trees Part 2: Medium Problems

Requires Milestone 30 installed. Stop the dev server, commit or back up local changes, and extract this ZIP into your existing DSAverse project root. On Windows PowerShell:

```powershell
node scripts/binary-trees-medium/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/binary-trees. Adds 12 lessons (337 → 349 practice problems, 348 source-linked). Binary Trees now has 20 of 35 source files covered, with Traversal and MediumProblems complete. There are still 15/20 fully completed modules. Next: Binary Trees Part 3 (15 HardProblems files).

## Included lessons

1. Maximum depth
2. Height-balanced binary tree
3. Diameter
4. Maximum path sum
5. Identical binary trees
6. Zigzag level order traversal
7. Anticlockwise boundary traversal
8. Vertical order traversal
9. Top view
10. Bottom view
11. Right view
12. Symmetric binary tree

All 12 files in the user's DhavalPanchal252/DSA-CPP folder 16_Binary_Trees/2_MediumProblems were inspected. Exact paths and Git blob hashes are recorded in source-map.json. Lessons and arena-compatible C++20 solutions are independently written; no changes to the original repository.

## Shared tree input contract

Read t then t whitespace-separated tokens. Use compact breadth-first serialization: root, then left and right child slots of every non-null parent in queue order. The literal null is a missing child and does not generate child slots. Omitted trailing slots are null. An empty tree is t=0 or t=1 with token null. The identical-tree exercise reads two consecutive complete encodings, each with its own t.

For example:

```text
7
1 2 3 null 9 4 null
```

represents:

```text
    1
   / \
  2   3
   \ /
   9 4
```

Values are signed 32-bit integers, including -1 and duplicates; t ≤ 20,001 per tree. Inputs must obey the valid compact encoding contract. The parser does not diagnose invalid encodings. Each reference solution is iterative and handles deep trees. The Tree owns all nodes with unique_ptr; child pointers are non-owning links to stable heap objects. For child-height/gain algorithms, reverse allocation order (parents always allocated before descendants) ensures child results are available before the parent's calculation.

## Output conventions and decisions

- Depth counts nodes; diameter counts edges. Empty depth or diameter is 0.
- Balanced, identical, and symmetric return YES or NO; empty is balanced and symmetric, and two empty trees are identical.
- Maximum path sum must use a nonempty simple path. All-negative results remain negative; empty returns NONE. 64-bit arithmetic avoids overflow with the allowed input values.
- Zigzag groups alternate left-to-right, right-to-left. Vertical order uses increasing column, then row, then value at equal coordinates. Both separate groups with a literal |.
- Boundary is root, non-leaf left boundary, leaves left-to-right, reversed non-leaf right boundary (root once).
- Top view chooses earliest left-first BFS visit at each column; bottom view chooses latest, including equal-depth ties. Right view chooses the last node at each depth.
- Single-sequence traversal outputs are space-separated; empty traversals return EMPTY.
- Complexity excludes shared tree construction/input storage and output unless stated; w is maximum width and h is tree height.
- Public samples use the existing whitespace-normalized checker. Extra fixtures are developer checks, not hidden online-judge cases.

## Installer

The script validates the predecessor marker, 12-source manifest, source subgroup, unique problem IDs/source paths and exact existing count anchors. It appends lessons to apps/web/src/arena/problems.ts and updates central count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. It creates a timestamped sibling backup of those files and restores them if writing fails. Reinstallation is a no-op. No existing lesson content, UI, accounts, progress storage, dependencies or paid services are changed.

## Developer verification

Optional native verifier requires C++20 compiler, e.g. g++ on PATH (or set $env:CXX to its executable):

```powershell
node scripts/binary-trees-medium/native-check.mjs
```

36 public samples and 4,515 extra fixtures, including every tree shape through six nodes, random trees, duplicate/signed extreme node values, alternative valid null encodings, structural mismatches, traversal coordinate ties, all-negative and overflowing 32-bit path sums, a 10,000-node chain, and large complete trees. Fixtures were generated using a separate Python oracle with brute-force endpoint path enumeration for small trees. Node regression independently checks slot parsing, tree signatures, DFS position/depth ordering and explicit postorder events.

All 56 reconstructed curriculum, content, ingestion and roadmap tests passed. Previous problems.ts bytes stayed intact as an exact prefix. Reinstall preserved all three target hashes; invalid predecessor was rejected before editing.

Limitations: the user's complete Windows checkout, lint, Vite build, browser/WebAssembly execution and account UI were not verified here. Run the local commands above.

Native verification result: all 12 starters passed strict C++20 syntax checking and all 12 reference programs compiled with -Wall -Wextra -Werror -pedantic-errors. All 4,551 native executions passed.
