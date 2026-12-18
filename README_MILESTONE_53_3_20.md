# DSAverse 53.3.20 — Maths

Incremental source approach review after Milestone 53.3.19 (Sorting). This change leaves the pinned DSA-CPP bundles, authored editorials, Arena reference implementations, routes, UI layout, database, OAuth configuration and saved progress unchanged.

## Coverage

| Review | Count |
| --- | ---: |
| Maths lessons | 9 / 9 |
| Original function selections | 9 |
| Input-reading original program selections | 3 |
| Cumulative reviewed lessons | 446 / 509 (87.6%) |
| Cumulative original approach selections | 761 |
| Remaining lesson reviews | 63 |

The three arithmetic main functions are input-reading original programs, not hard-coded demonstrations. Incorrect or unsafe originals retain a separately selectable source excerpt without replacing the corrected authored method. Source ranges point to the unchanged pinned commit. The Practice reference remains independent of theoretical approaches and original source excerpts.

## Lesson highlights

| Lesson | Reviewed source and caveats |
| --- | --- |
| Count digits | Repeated signed division; original reports zero digits for 0. |
| Reverse number | Guarded signed reversal; original silently exits on overflow. |
| Palindrome | Arithmetic reversal; original can accept negative palindromes and exits silently on overflow. |
| Armstrong number | Rounded floating-point powers and an int sum; wide inputs can cause undefined out-of-range conversion. The reference uses exact integer powers. |
| Divisors | Square-root factor pairs with duplicate square root suppressed, O(k) returned storage and separate driver sort. |
| GCD | Ascending and descending scans are valid only for positive operands; recursive and iterative modulo versions handle zero correctly. The unchanged full file calls undefined GCD. |
| Prime | Square-root trial division; original uses floating-point sqrt while reference uses an integer condition. |
| Prime factorization | Unique factors by shrinking remainder; returned vector, hard-coded driver, and empty result for 1 are distinct from the output contract. |
| Sieve | Excludes the upper endpoint, starts marking at prime squares, uses packed vector<bool>, and has safe int products within lesson bounds. |

## Verify

From the repository root using Node 22.19.0 or later:

```sh
node --test scripts/maths-approaches/maths-review.test.mjs scripts/multi-approach/multi-approach.test.mjs scripts/maths/maths.test.mjs
node scripts/maths-approaches/native-original-check.mjs
node scripts/maths-approaches/native-reference-check.mjs
pnpm build
pnpm lint
```

The optional native checks require GCC (or an equivalent compatible compiler via CXX). The original sources use the GNU convenience header, and the GCD driver is expected to fail compilation; the test separately checks its exact function excerpts. The original Armstrong checks deliberately restrict inputs to safe ranges rather than execute undefined conversions.

### Verification completed

- Node 24.24.0: 85 tests passed across all active approach-review suites and the existing Maths content tests, including 508 pinned Git blob hash checks and legacy links.
- GCC 14.2.0: all nine formatted reference programs compiled with strict C++20, warnings-as-errors and passed 446 distinct input/output cases (27 published samples, 419 additional cases).
- GCC: eight original full programs compiled in GNU++17; the GCD full program's undefined GCD failure was confirmed. Exact original function excerpts compiled in strict C++20 and passed 32,226 deterministic checks; 13 standalone original program cases verified behavior, including intentional divergences.
- The test environment materialized the relevant repository files through GitHub rather than a dependency-installed clone. A complete frontend build, lint, browser test, production foundation test, and Windows verification were not performed in this milestone. Run the build and lint in a dependency-installed checkout before merging or deploying.

## Integration

This milestone is delivered as a normal Git branch/commit rather than a Windows ZIP installer. Review the diff and merge through GitHub; no new dependencies, migrations, secrets or external provider setup are required. The previously reported guest Arena source assertion and large-bundle warning are out of scope.

Next suggested review: Hashing (six remaining lessons).
