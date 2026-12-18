# DSAverse — Milestone 53.3.11: Sliding Window & Two Pointers

Incremental update for 53.3.10 (Bit Manipulation). Stop development servers before applying. No new dependencies, backend changes, migrations, theme redesign, problem IDs, or progress reset. Pinned original C++ source and all Arena reference implementation bodies remain unchanged.

## Coverage

- All 13 Sliding Window lessons: 24 reviewed source approaches, covering all 29 detected non-driver functions (24 primary + five required helpers).
- Cumulative: 381 reviewed source options across 204 lessons (40.1% of the 509-entry curriculum). All 509 entries and 508 pinned original files remain.
- Every approach includes the exact original source range, algorithm steps, specific time/space complexity derivation, assumptions and caveats. For source strings passed by value, space includes the copy separately from the constant working table.
- Shared helper functions appear as their own exact source selections, not mixed with unrelated code.
- Existing original approach IDs and legacy editorial links remain valid. Distinct or incompatible original algorithms do not replace the independent written approaches.

## Representative source findings

| Lesson | Source-specific review |
|---|---|
| Longest subarray with sum at most K | Quadratic enumeration versus amortized-linear two pointers. Nonnegative values and budget are necessary for monotone shrinking. Both source functions use int, but valid sums/budgets can exceed its range. |
| Maximum card points | Enumerate all K+1 splits by exchanging one prefix card for one suffix card. O(K+1) after input. Correctly initializes best to the score even when all cards are negative, but int partial sums can overflow. |
| Longest unique substring | Compare repeat-stopping enumeration and direct jumps to the last occurrence inside the current window. Fixed ASCII table, with by-value string copy separately accounted for. |
| Maximum consecutive ones | Explain zero-budget invariant and total pointer moves; K=0 and empty inputs. |
| Fruit baskets | At most three transient hash keys, so even collision work is bounded by a constant; erase zero frequencies. |
| Longest substring with at most K distinct | At most min(52,K+1) transient keys. Input string copy and empty-line driver issue documented. |
| Repeating character replacement | Historical maxFreq may be stale but remains sufficient to obtain the correct maximum length. The independent reference maintains exact frequencies. The original full driver contains an uncommented text line and fails to compile unchanged; selected source functions are intact. |
| Binary subarray sum | Count at most goal and goal−1; every valid suffix contributes right−left+1. Guard negative budget. Int counts can overflow at 100,000 zeros (5,000,050,000 subarrays). |
| Nice subarrays | The original brute force checks remainder !=0; the optimal helper uses signed remainder directly. For [-3,2,-1], K=1, original optimal returns 0 instead of 4. The separate reference correctly handles negative odds and 64-bit counts. |
| Substrings containing a,b,c | Original optimal counts all right extensions for each valid left boundary, unlike the independent last-occurrence method. Int answer overflows for sufficiently long repeated abc. |
| Exactly K distinct integers | At-most subtraction with frequency-map cleanup. O(n) expected, O(n*d) worst collision work; d=min(n,K+1). Counts need 64 bits. |
| Minimum window substring | The brute-force implementation rebuilds m target frequencies per start, giving O(n(m+n)+m+1), not simply O(n²). Sliding window tracks remaining demand including duplicates; both preserve earliest ties. Source returns empty string instead of NONE and uses token input. |
| Minimum window subsequence | Forward greedy matching then backward contraction and restart, O(nm), O(1) working state excluding copies and output. Distinct from the independently selectable O(m)-space DP method. Correct subsequence order, earliest tie and missing-window distinction. |

Source observations intentionally avoid signed overflow, invalid indexing, and out-of-contract inputs with undefined behavior. Native original tests compile the precise non-driver functions, not the full files (in particular the character-replacement driver is not compilable as written).

## Install (Windows PowerShell)

Download the ZIP into Downloads, then:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Sliding_Window_Approach_Review_Milestone_53_3_11.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/window-approaches/install.mjs
pnpm dev
```

The hash-checked installer verifies previous file versions, pinned source bundle and payload. It refuses unexpected local edits before applying. Creates a dated sibling backup and is idempotent.

## Verify locally

- http://localhost:5173/problem/window-longest-at-most-sum?tab=solution — window invariant and 64-bit caveat.
- http://localhost:5173/problem/window-character-replacement?tab=solution — historical maximum frequency and original driver caveat.
- http://localhost:5173/problem/window-nice-subarrays?tab=solution — negative parity counterexample and helper source ranges.
- http://localhost:5173/problem/window-minimum-substring?tab=solution — target rebuild cost, duplicate counts, ties.
- http://localhost:5173/problem/window-minimum-subsequence?tab=solution — forward/backward source and independent DP reference.

Check both themes, responsive layout, source ranges, copying, GitHub links and old approach links.

```powershell
node --test scripts/window-approaches/window-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

Optional native checks (GNU g++ on PATH):

```powershell
node scripts/window-approaches/native-original-check.mjs
node scripts/window-approaches/native-reference-check.mjs
```

## Validation

- 121 active regression tests passed, preserving pinned source hashes and existing exact-oracle fixtures.
- GNU C++17 compiled all 29 detected original functions in isolation from their drivers; 15 selected defined-behavior observations passed, including the known negative parity failure.
- All 13 formatted practice references compiled under strict C++20 warnings-as-errors and passed 767 valid-input cases (39 authored samples + 728 additional deterministic brute-force, boundary and maximum-size cases). These tests are not exhaustive correctness proofs.
- Installer clean installation, rerun/no-op, unexpected-local-edit refusal and all 10 post-install targeted tests passed.
- Frontend TypeScript/Vite build passed. Lint completed with no errors and three existing warnings (catalog-model regex, Workspace mixed exports, LessonPage state setter in effect); Vite large-bundle warning remains for a later performance pass.
- Live browser rendering remains pending (previous local Chromium executable could not launch). The previously documented unrelated legacy Arena assertion under scripts/production-foundation remains excluded and unchanged.
