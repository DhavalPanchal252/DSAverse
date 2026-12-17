# DSAverse Milestone 23 — Stacks & Queues Part 1

Requires Milestone 22 installed. Stop the development server, commit local changes, and extract into the existing DSAverse root.

```powershell
node scripts/stacks-queues/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/stack-queue. Adds 16 exercises (232 → 248 total; 247 source-linked). The Stacks & Queues module is 16/32 covered; 10 of 20 modules are complete. Part 2 will cover files 17–32.

The installer only appends to `apps/web/src/arena/problems.ts` and updates count anchors in `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs`. It validates prior milestone/schema markers, IDs, source paths and expected anchors before writing. It backs up the three files in a sibling `DSAverse-stacks-queues-backup-...` folder and restores the originals if a write fails. Reinstalling does nothing. Existing compiler, UI, progress keys, notes and bookmarks are not rewritten. No new npm dependencies or paid services.

## Included lessons

1. Array stack
2. Circular array queue
3. Queue using two stacks — costly enqueue
4. Queue using two stacks — efficient enqueue
5. Stack using one queue
6. Stack using two queues
7. Linked-list stack
8. Linked-list queue
9. Balanced brackets
10. Min stack using pairs
11. Min stack using encoded values
12. Infix to postfix
13. Infix to prefix
14. Prefix to infix
15. Postfix to infix
16. Postfix to prefix

Exact filenames and source implementations 1–16 were inspected in the user's `DhavalPanchal252/DSA-CPP` repository, `11_Stack_Queue`. New reference solutions were independently written using standard C++20. The original repository was not modified.

## Arena decisions

- Data-structure exercises are command-driven. Successful insertions return OK; bounded overflow returns FULL with no mutation. Empty queries and removals return EMPTY, so a valid -1 value is not ambiguous; source sample labels are replaced by canonical outputs. Peek/front/rear do not mutate; SIZE returns count; EMPTY/FULL print YES/NO. Each operation has one output line (the arena compares whitespace-normalized output). Bounded inputs give capacity then q; others give q only.
- The two distinct queue-from-stacks files retain their separate lessons. File 3 uses costly enqueue and constant-time dequeue. File 4 is improved to transfer lazily only when outgoing is empty, giving O(1) amortized dequeue/front rather than moving all values back after every query.
- Linked-list implementations release nodes after removal and at destruction. Min stack using a pair stores per-entry minima; arithmetic encoding uses long long so the signed 32-bit input bounds cannot overflow the encoding.
- Balanced brackets allow the empty line, return YES/NO, and only accept bracket characters per contract.
- Expression exercises use valid whitespace-free syntax, single ASCII letter/digit operands, binary + - * / ^, right-associative ^, other operators left-associative; ^ is notation for exponentiation, not a C++ evaluation operator. No unary operators or multidigit operands are included. Infix output is fully parenthesized for each binary operator.
- Prefix/postfix reconstruction uses a tree of node indices and emits each character once, rather than building potentially quadratic intermediate strings. The parser relies on the valid-input contract. This is a notation converter, not an arithmetic evaluator.
- The supplied console drivers help test behavior, but learners can replace them. The existing checker verifies output, not internal container count, use of linked nodes, or time complexity.

## Verification

Optional native test runner (requires g++ on PATH or set $env:CXX to a C++20 compiler executable):

```powershell
node scripts/stacks-queues/native-check.mjs
```

All 16 reference solutions compiled under strict C++20 flags and passed 4,215 executions (48 public samples and 4,167 developer fixtures), including circular queue reuse, overflow and underflow, duplicate minima, signed 32-bit boundaries, bracket nesting, associativity, and skewed expression trees. The fixtures were also checked using independent command simulations, bracket reduction, expression-tree traversal and a Pratt parser. All 16 starter programs passed C++20 syntax-only checks. All 38 reconstructed curriculum regression tests passed. Reinstall preserved the three SHA-256 hashes. The previous problems.ts remained an unchanged byte prefix.

Full local Windows checkout, lint, React/Vite build, browser/WebAssembly execution and account UI are not verified here. Run the full local verification commands. Extra fixtures are not online judge hidden cases.
