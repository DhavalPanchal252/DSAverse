# DSAverse — Milestone 53.3.12: Heaps

Incremental update for 53.3.11 (Sliding Window). Stop development servers before applying. No new dependencies, backend changes, migrations, theme redesign, problem IDs, or progress reset. Pinned original C++ source and all Arena reference solution bodies remain unchanged.

## Coverage

- All 12 Heap lessons: 18 reviewed source options (14 primary implementations and four complete classes).
- All 25 detected non-driver functions accounted for: 14 primary, eight selectable class member operations, one nested comparator, and two related driver utilities.
- Cumulative: 399 reviewed source options across 216 lessons (42.4% of 509 curriculum entries). All 509 entries and 508 pinned original files are retained.
- Every approach includes the original source range, actionable steps, specific time/space derivation, assumptions and limitations. Complete class selections include constructors and state, while related operations/required helpers retain exact source ranges.
- Existing source identifiers, earlier lessons and legacy authored links remain valid; the independent practice reference stays selectable. No original source has been rewritten to disguise errors.

## Representative source findings

| Lesson | Source-specific review |
|---|---|
| Heap initialization | Raw new int[C] allocates uninitialized fundamental-type slots; metadata is constant work, allocation cost implementation-dependent. No destructor or safe copy ownership. RAII reference uses owned vector storage. |
| Insert into min-heap | Append then repair the ancestor path. Worst-case logarithmic insertion, constant rejection on full, linear print. Distinguish class capacity, logical size, equal-value handling and the source's different Overflow output. |
| K-th largest | Compare three actual methods: bounded min-heap, full max-heap, sorting. Pushing n values separately is not linear bulk heapify; by-value sort copies the entire input. |
| K-th smallest | Full min-heap versus bounded max-heap. Rank counts duplicates; all methods require 1≤K≤n. |
| Nearly sorted | Hold at most min(n,K+1) transient candidates; O(n log(K+2)+1) includes K=0. Original mutates input rather than streaming output. Displacement guarantee is essential. |
| Merge K sorted lists | Value heap builds fresh nodes; node heap relinks original lists. Both allocate and leak dummy nodes; input ownership differs. Exact nested CompareNode::operator() and related createList/printList selections are available. |
| Task scheduler | Heap simulation counts idle gaps in bulk, rather than iterating the cooldown. Mathematical formula returns 25 for empty tasks with C=0. Both source int totals can overflow (e.g. four A tasks, C=10⁹, requires 3,000,000,004). |
| Consecutive groups | Ordered-map greedy minimum is forced. start+i can overflow near INT_MAX; original full driver also has split identifier isN  StraightHand, so it fails to compile unchanged. |
| Connect ropes | Total cost is long long, but source computes first+second in int before widening and reinserts into an int heap. Four lengths of 10⁹ require 8,000,000,000. Wide heap keys and wide operands are required. |
| Top K frequent | The frequency map still consumes O(d) space even with a bounded heap. Original max/min heap pairs prefer larger values for ties, and min-heap drain reverses rank order. For [4,-2,4,-2,0,0], K=2, original outputs [4,0] and [0,4]; expected [-2,0]. |
| K-th largest stream | Constructor and add maintain at most K retained candidates. Before K values exist, source returns the current minimum rather than NONE. Heap backing growth is amortized; worst single reallocating insertion may be linear. |
| Median stream | Lower max-heap and upper min-heap partition sorted halves with size difference 0 or 1. Source casts each integer before averaging and avoids overflow, but empty median access is invalid. Reference guards NONE and keeps fixed one-decimal output. |

Tests compile exact non-driver source (including full class definitions) in isolated namespaces. The native original harness intentionally skips signed overflow and empty-heap dereferences, and does not assert that full original demo drivers compile or implement the Arena protocol. It observes documented defined-behavior discrepancies rather than rewriting them.

## Install (Windows PowerShell)

Download ZIP to Downloads:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Heaps_Approach_Review_Milestone_53_3_12.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/heap-approaches/install.mjs
pnpm dev
```

The hash-checked installer verifies previous file versions, pinned source bundle, and payload; refuses unexpected local changes before applying, creates a dated sibling backup, and is idempotent. No account data or progress reset.

## Verify locally

- http://localhost:5173/problem/heap-min-heap-insert?tab=solution — class and member selections.
- http://localhost:5173/problem/heap-kth-largest?tab=solution — three original methods plus accurate space accounting.
- http://localhost:5173/problem/heap-merge-k-lists?tab=solution — value versus node heap, comparator and utilities.
- http://localhost:5173/problem/heap-task-scheduler?tab=solution — two approaches and empty-input/overflow cautions.
- http://localhost:5173/problem/heap-connect-ropes?tab=solution — wide arithmetic caveat.
- http://localhost:5173/problem/heap-top-k-frequent?tab=solution — tie-order mismatch.
- http://localhost:5173/problem/heap-median-stream?tab=solution — complete class, operation costs and empty-query guard.

Check both themes, responsive layout, copy text, exact source links and old deep links.

```powershell
node --test scripts/heap-approaches/heap-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

Optional native checks (GNU g++ on PATH):

```powershell
node scripts/heap-approaches/native-original-check.mjs
node scripts/heap-approaches/native-reference-check.mjs
```

## Validation

- 125 active regression tests passed, including exact 508 pinned Git blob hashes and existing exact-oracle fixtures. The previously documented unrelated legacy Arena assertion under scripts/production-foundation remains excluded and unchanged.
- GNU C++17 compiled all 25 detected original functions and four reviewed class definitions in context; 21 defined-behavior observations passed, including known incorrect outputs. The tests do not execute undefined behavior.
- All 12 formatted practice references compiled under strict C++20 warnings-as-errors and passed 841 valid-input cases (36 authored samples + 805 deterministic additional cases including exhaustive tiny cooldown/rope oracles and wide boundary values). These are not exhaustive correctness proofs for all constraints.
- Installer clean installation, rerun/no-op, unexpected-local-edit refusal and all 10 post-install targeted tests passed.
- Full frontend TypeScript/Vite build passed. Lint completed with no errors and three existing warnings (catalog-model regex, Workspace mixed exports, LessonPage state setter in effect); Vite large-bundle warning remains for a later performance pass.
- Live rendering in both themes remains pending (previous local Chromium executable could not launch).
