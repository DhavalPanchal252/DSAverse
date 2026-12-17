# DSAverse Milestone 21 — Linked Lists Part 1

Requires Milestone 20 (Strings) installed. Stop the dev server and commit local changes before extracting the ZIP directly into the existing DSAverse repository. Run the installer from the project root.

```powershell
node scripts/linked-lists/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/linked-lists. The milestone adds 16 problems (200 → 216 total, 215 linked to source files); 16 of 32 linked-list source files are ready. Part 2 will cover the remaining 8 singly linked-list and 8 doubly linked-list exercises.

The installer edits only:
- `apps/web/src/arena/problems.ts` (append content; retain prior problems and keys)
- `scripts/problem-content/content.test.mjs` (update catalog counts)
- `scripts/roadmap/sheet.test.mjs` (update counts, scope the nested-group assertion to actual source rows, excluding fallback Curated lessons which now legitimately exist when a fixture omits catalog entries)

It verifies predecessor and schema markers, duplicate IDs/paths, and all expected test anchors before writing. It backs up the three files in a sibling `DSAverse-linked-lists-backup-...` folder and restores the originals if a write fails. Reinstall is a no-op. Existing UI, compiler integration, progress, notes and bookmarks are untouched. No new npm dependencies or paid services.

## Lessons

1. Create a node
2. Convert array to linked list
3. Length
4. Search
5. Deletion (front, back, by position, first matching value)
6. Insertion (front, back, position, before/after first matching value)
7. Middle node
8. Reverse list
9. Detect cycle
10. Cycle entry
11. Cycle length
12. Palindrome
13. Odd/even positional reorder
14. Remove kth node from end
15. Delete middle
16. Merge sort

All filenames and source implementations for these lessons were checked in the user's `DhavalPanchal252/DSA-CPP` repository, `10_Linked_List/1_singlyLinkedList`. The original repository was not changed. Solutions were independently written using standard C++20 headers and real node/pointer operations.

## Arena decisions

- Node creation checks data and NULL, not a nondeterministic address. Empty list output is NONE.
- All positions except kth-from-end are zero-based. Even-length middle chooses the second middle.
- Front/back/position/value insertion and deletion modes are combined into one exercise per source file. Invalid positions or missing targets are no-ops; value operations use the first match.
- Cycle problems explicitly accept a tail-link position (-1 for acyclic), support self-loops, compare pointer identity, and break the link before freeing nodes. Cycle entry outputs the index, not node data (which can repeat). The input cycle position is used to build the list, so a learner could bypass Floyd by directly using the input; the existing output checker cannot enforce algorithm choice.
- Palindrome restores reversed links; merge sort uses O(log n) recursion stack and no linear auxiliary buffer. Complexity excludes input-node construction and output traversal unless indicated.
- The existing whitespace-normalized checker validates console output, not internal pointer use or performance. Additional fixtures are developer tests, not an online judge's hidden cases.

## Verification

Native optional check (requires available g++ or a compiler executable set via $env:CXX):

```powershell
node scripts/linked-lists/native-check.mjs
```

All 16 reference solutions compiled with strict native C++20 flags and passed 7,525 executions (48 public samples and 7,477 additional deterministic checks against independent list oracles, including n=0, duplicates, invalid positions, cycle entry and self-loops). All 16 starter programs passed C++20 syntax checks. All 34 reconstructed curriculum/roadmap tests passed. Reinstallation preserved SHA-256 hashes of the three edited files, and the previous problems.ts content was preserved byte for byte. The test snapshot was reconstructed from earlier milestone ZIPs; the actual Windows checkout, full React/Vite build, lint, browser WebAssembly runtime, and account-enabled UI were not tested here. Run the full local commands above.
