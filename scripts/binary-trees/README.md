# DSAverse Milestone 30 — Binary Trees Part 1: Traversals

Requires Milestone 29 installed. Stop the dev server, commit or back up local changes, and extract into the existing DSAverse root. On Windows PowerShell:

```powershell
node scripts/binary-trees/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/binary-trees. Adds 8 lessons (329 → 337 practice problems, 336 source-linked). Covers 8 of the 35 Binary Trees source files, completing the entire Traversal subgroup. There are still 15/20 fully completed modules; Binary Trees is in progress. Next: Binary Trees Part 2 (the 12 MediumProblems source files), then Part 3 (15 HardProblems files).

## Included source-linked lessons

1. Introduction to binary trees — construct and inspect links
2. Recursive preorder, inorder and postorder
3. Preorder, inorder and postorder in one iterative traversal
4. Level order traversal grouped by depth
5. Iterative preorder traversal
6. Iterative inorder traversal
7. Iterative postorder using two stacks
8. Iterative postorder using one stack

All eight files in the user's DhavalPanchal252/DSA-CPP folder 16_Binary_Trees/1_Traversal were inspected. Exact paths and Git blob hashes are recorded in source-map.json. Lessons and C++20 solutions are independently written for the DSAverse arena. No changes to the original repository.

## Shared tree input contract

First read the number of tokens t, then t whitespace-separated tokens. Use compact breadth-first serialization: root token, then the left and right child slots of every non-null node in queue order. The literal null is a missing child and does NOT itself generate child slots. Omitted trailing slots are null. A valid empty tree is either t=0 or t=1 with token null.

For example:

```text
6
1 2 3 null null 4
```

represents:

```text
    1
   / \
  2   3
     /
    4
```

Node values are signed 32-bit integers, including -1 and duplicates; t≤20,001. Inputs must obey the compact encoding contract (no excess tokens beyond all possible child slots); the parser does not try to diagnose malformed out-of-contract inputs. Recursive traversal additionally limits height to 512 nodes; iterative lessons support the full token bound. The node constructor sets both child pointers to null. The Tree object owns nodes with unique_ptr in a vector; children are non-owning pointers to stable heap-allocated nodes. This avoids both leaks and recursive destruction of deep chains. Starter 1 leaves construction as a TODO, and the later starters provide the parser so learners can focus on traversal.

## Output conventions

- Introduction prints root, immediate left, immediate right, right-left; absent links are null.
- Three-order exercises print PRE values | IN values | POST values; an empty sequence is EMPTY.
- Level order prints each level separated by the literal |. No null placeholders in the traversal itself.
- Single-order traversals print space-separated values, or EMPTY.
- Spaces and newlines are normalized by the existing checker, so explicit separators retain meaningful group boundaries.
- Duplicate values must not be used as node identity. One-stack postorder uses a pointer to the last completed subtree rather than comparing values.
- Algorithm complexity excludes shared tree construction/input storage and output unless documented otherwise; recursive call stack and explicit traversal stacks are accounted for separately.
- The exact-output checker cannot enforce whether a user used recursion or the specified number of stacks. Additional fixtures are developer checks, not hidden online-judge cases.

## Installer

Validates predecessor marker, eight-source manifest and subgroup, duplicate IDs/source paths, and prior exact count anchors. Appends to apps/web/src/arena/problems.ts; updates central count assertions in scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. It backs up these three files in a sibling timestamped directory and restores them if a write fails. Reinstallation is a no-op. No preceding lesson content, UI, user account/progress, dependencies, or paid services are changed.

## Developer verification

Optional native verifier requires a compatible C++20 compiler, e.g. g++ on PATH (or set $env:CXX to its executable):

```powershell
node scripts/binary-trees/native-check.mjs
```

24 public samples plus 2,602 deterministic extra fixtures. Coverage includes every binary tree shape up to six nodes, random shapes, alternate valid trimmed/untrimmed encodings, empty roots, sparse links, zero and negative values, duplicates, signed integer extremes, 512-node recursive chains, 10,000-node iterative chains, and an 8,191-node complete tree. The generator checks small cases using separate recursive traversals and depth buckets, and chains via closed forms. The Node tests independently verify compact slot parsing, height limits, group boundaries, and traversal order using a named-event work list and depth buckets.

All 54 reconstructed content, curriculum, ingestion and roadmap tests passed. Previous problems.ts bytes stayed intact as an exact prefix; repeat install preserved all three target hashes. Invalid predecessor is rejected before editing.

Limitations: full local Windows checkout, lint, Vite build, browser/WebAssembly compiler runtime and account UI were not verified here. Run the local commands above.
