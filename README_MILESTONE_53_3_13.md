# DSAverse — Milestone 53.3.13: Greedy Algorithms

Incremental update for 53.3.12 (Heaps). Stop development servers before applying. No new dependencies, backend changes, migrations, theme redesign, problem IDs, or progress reset. Original pinned C++ source and all Arena reference solution bodies remain unchanged.

## Coverage

- All 15 Greedy Algorithms lessons: 17 original source approaches and four required helpers (all 21 detected non-driver functions).
- Cumulative: 416 reviewed source options across 231 lessons (45.4% of the 509-entry curriculum). All 509 entries and 508 pinned original files remain.
- Each approach includes exact source ranges, actionable steps, why the greedy choice works, detailed time and space derivation, input assumptions and source-specific limitations.
- Required comparator and recursive helper snippets remain independently selectable. The authored independent practice approaches and existing deep links remain available. Source caveats are not hidden by replacing the original code.

## Representative source findings

| Lesson | Source-specific review |
|---|---|
| Assign cookies | Matching smallest adequate cookie to easiest request preserves larger cookies; two sort costs and typical sort stack are included. Both input vectors are mutated. |
| Fractional knapsack | Density exchange argument only applies to divisible items. Original copies both arrays, uses floating-point ratios, accepts int capacity (not full 10¹¹ bound), and prints default significant-digit precision rather than canonical six-decimal rounding; e.g. 1/128 prints 0.0078125 instead of 0.007813. Exact scaled integer reference stays selectable. |
| Lemonade change | Prefer 10+5 over three 5 bills to preserve smaller bills. Input restricted to valid denominations. |
| Wildcard parentheses | Exponential recursive interpretation versus linear feasible open-count interval. The recursive wrapper and greedy function both copy the string; the original driver runs the exponential method first. |
| Maximum meetings | Earliest finish exchange argument, tie by original index, sorted chosen indices. endTime=−1 rejects negative or −1 starts; starts [-5,-4,-2], finishes [-4,-3,-1] gives empty rather than [1,3]. Strictly greater start required. |
| Jump Game | Reachable prefix frontier represents all reachable indices. i+nums[i] fits int under Arena constraints. |
| Jump Game II | Two implementations of BFS layers: explicit ranges and single scan. Original range version may not terminate on unreachable inputs; single-scan implementation returns 2 for [1,0,1] instead of −1. Reference guards stalled progress. |
| Minimum platforms | Peak concurrent occupancy; arrival at equal departure time counts as overlap. Original returns 1 for empty input rather than 0. |
| Job sequencing | Profit-first latest-slot greedy versus independent predecessor DSU. Raw slots allocated to max deadline D, so space is O(n+D) and time O(n log(n+1)+D+n·min(n,D)+1). Deadline 10⁹ can request roughly 4 GB of int slots. Empty max_element dereference and signed profit overflow also documented. Reference caps slots at n and uses wide profit accumulation. |
| Candy | Two directional lower bounds and elementwise max. Empty arrays trigger invalid indexing; 100,000 increasing ratings require 5,000,050,000 candies, overflowing the int total. |
| Shortest job first | Adjacent exchange proves shortest duration first for all jobs initially available. Original empty input invalid; int return type cannot represent the full average even with long long accumulation. Six 10⁹-duration jobs give 2,500,000,000. |
| LRU page faults | Hash table + recency list, expected linear but collision-sensitive worst case. Zero capacity causes empty list access; original driver uses nonstandard GNU VLA. Reference guards zero capacity. |
| Insert interval | Three contiguous input segments. Touching closed endpoints merge, source mutates newInterval, returned output size counted separately. |
| Merge intervals | Sorted last-result invariant, touching closed endpoints merge. Source sorts input in place and prints no EMPTY marker for empty input. |
| Nonoverlapping intervals | Earliest finish maximizes retained count; touching endpoints are compatible here, unlike closed merging or strict meetings. Original dereferences interval 0 on empty input. |

Native original tests intentionally skip cases with undefined behavior, possible nontermination and impractically large allocations; defined-behavior discrepancies are tested. They compile exact non-driver functions in isolated namespaces, not the original demo drivers.

## Install (Windows PowerShell)

Download ZIP to Downloads:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Greedy_Approach_Review_Milestone_53_3_13.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/greedy-approaches/install.mjs
pnpm dev
```

The hash-checked installer verifies prerequisite versions, pinned source bundle and payload; refuses unexpected local edits before applying, creates a dated sibling backup and is idempotent. It does not reset account data or progress.

## Verify locally

- http://localhost:5173/problem/greedy-fractional-knapsack?tab=solution — source comparator and exact reference rounding.
- http://localhost:5173/problem/greedy-wildcard-parentheses?tab=solution — recursion helper and greedy interval.
- http://localhost:5173/problem/greedy-jump-minimum?tab=solution — two original implementations and unreachable case.
- http://localhost:5173/problem/greedy-job-sequencing?tab=solution — uncapped slot cost and independent DSU reference.
- http://localhost:5173/problem/greedy-lru-page-faults?tab=solution — zero-capacity exception.
- http://localhost:5173/problem/greedy-insert-interval?tab=solution — mutation and closed intervals.
- http://localhost:5173/problem/greedy-nonoverlapping-intervals?tab=solution — endpoint compatibility.

Check both themes, responsive layout, copied snippets, GitHub source links and old deep links.

```powershell
node --test scripts/greedy-approaches/greedy-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

Optional native checks (GNU g++ on PATH):

```powershell
node scripts/greedy-approaches/native-original-check.mjs
node scripts/greedy-approaches/native-reference-check.mjs
```

## Validation

- 130 active regression tests passed, preserving exact 508 pinned Git blob hashes and existing oracle fixtures. The previously documented unrelated legacy Arena assertion under scripts/production-foundation remains excluded and unchanged.
- GNU C++17 compiled all 21 original detected functions and passed 21 selected defined-behavior observations, including known incorrect original results.
- All 15 formatted practice references compiled under strict C++20 warnings-as-errors and passed 950 valid-input cases (45 authored samples + 905 additional deterministic cases with independent exhaustive matching, fractional subset enumeration, wildcard states, subset schedules, interval graph connectivity, direct numeric oracles and wide/maximum-size inputs). These do not prove correctness for every input.
- Installer clean installation, rerun/no-op, unexpected-local-edit refusal and all 11 post-install targeted tests passed.
- Full frontend TypeScript/Vite build passed. Lint completed with no errors and three pre-existing warnings (catalog-model regex, Workspace mixed exports, LessonPage state setter in effect); Vite large-bundle warning remains for a later performance pass.
- Live rendering in both themes remains pending (previous local Chromium executable could not launch).
