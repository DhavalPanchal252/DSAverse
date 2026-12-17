# DSAverse Milestone 22 — Linked Lists Part 2

Requires Milestone 21 installed. Extract directly into the existing DSAverse repository, after stopping the dev server and committing your local changes.

```powershell
node scripts/linked-lists-advanced/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/linked-lists. Adds 16 problems (216 → 232, of which 231 map to source files). Completes all 32 Linked Lists source files: 24 singly and 8 doubly linked list exercises. 10 of 20 curriculum modules are complete. Next milestone: Stacks & Queues Part 1.

The installer changes only:
- `apps/web/src/arena/problems.ts` (append 16 lessons without modifying the old data).
- `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs` (update catalog counts).

The installer validates the previous marker, problem schema, unique IDs and source paths, and count anchors before writing. It backs up all three files in a sibling `DSAverse-linked-lists-advanced-backup-...` folder and restores originals if a write fails. Repeat installation is a no-op. It does not modify UI, compiler integration, student progress, notes, or bookmarks. No new npm dependencies or paid services.

## Contents

Singly linked lists:
- Sort 0s, 1s and 2s; intersection by node identity; add one; add two numbers; reverse complete k-groups; rotate right; flatten multilevel list; clone list with random pointers.

Doubly linked lists:
- Create node; build from array; delete by front/back/position/first value; insert at front/back/position/before first value; reverse; delete all occurrences; find distinct two-sum pairs; remove duplicates from sorted list.

All 16 remaining source filenames and implementations were inspected in the user's `DhavalPanchal252/DSA-CPP` repository, `10_Linked_List`. New reference solutions use independently written standard C++20 code. The upstream repository is unchanged.

## Deterministic contracts and decisions

- For intersection, the B prefix is connected to A at index k, with -1 indicating no shared suffix. The result is the index in A, not its possibly duplicated value. Empty prefixes are handled. The output checker cannot prevent a direct k shortcut.
- Addition uses most-significant-first digits, nonempty canonical numbers and explicit carry; it avoids native integer overflow on long digit lists.
- k-group reversal leaves incomplete groups untouched; rotation takes nonnegative k modulo n (and empty lists stay empty).
- Flatten uses a min-heap over sorted bottom chains, accepts any horizontal order and clears next links. Its complexity is O(N log(c+1)) time and O(c) auxiliary space for N nodes and c columns.
- The clone exercise uses value:random-index output; -1 means null. The supplied driver independently verifies the original links and values are restored, the copy is a distinct chain with all expected random links, and no clone node aliases an original. The O(1) auxiliary space claim refers to the clone function and excludes copy nodes and the O(n) checking driver. The learner may edit the program; output-only grading cannot enforce the driver, memory identity, or algorithm choice.
- Doubly linked list mutation exercises print both forward and backward traversals separated by a literal |, or NONE | NONE when empty. The supplied helper checks reciprocal prev links; it does not replace a full structural judge. Indexing is zero-based, and invalid insert/delete positions or missing targets are no-ops. Insertion by value is BEFORE the first match, as in the source.
- Two-sum DLL emits unique value pairs in ascending first-value order, allows equal values only when supported by two different nodes, and prints NONE when no pair exists. Duplicates and empty inputs have explicit behavior.

## Verification

Optional native check, requires g++ or set $env:CXX to a C++20 compiler executable:

```powershell
node scripts/linked-lists-advanced/native-check.mjs
```

- 16 strict C++20 reference builds, with `-Wall -Wextra -Werror -pedantic-errors`.
- 7,810 native executions passed (48 public samples and 7,762 independent deterministic fixtures). Includes empty, singleton, duplicate, long digit, shared-node, self-random, missing target, boundary and 1000-node inputs.
- All 16 starter programs passed C++20 syntax-only checking.
- 36 reconstructed curriculum/roadmap tests passed, including all 32 unique linked-list source mappings and the independent array and BigInt oracles.
- Repeat install preserved the exact three updated file SHA-256 hashes. The prior problems.ts bytes were preserved as an unchanged prefix.
- The full local Windows checkout, React/Vite build, lint, browser/WebAssembly execution, and account UI were not tested here. Run the complete local verification commands. Extra cases are local developer fixtures, not hidden online-judge tests.
