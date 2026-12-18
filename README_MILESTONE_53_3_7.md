# DSAverse — Milestone 53.3.7: Advanced Strings source-approach review

Incremental update for Milestone 53.3.6 (Strings review). Stop the development servers before applying it. No new dependencies, backend changes, database migrations, lesson IDs, progress reset or theme redesign.

## Coverage

- All 15 Advanced Strings lessons reviewed: 18 original implementation approaches, 24 required helper functions, and one related standalone whole-string hashing utility. All 43 detected source functions are covered.
- Sixteen new approach mappings and two refined existing mappings bring the cumulative review to 205 approaches in 102 lessons.
- Each method includes the exact original source range, algorithm steps, actual time and space analysis, derivations and limitations.
- The Source selection dropdown distinguishes Required helpers for this approach, Related original utilities, and other detected functions. Global constants and demo drivers are still visible in Full original file; excerpts are not guaranteed standalone programs.
- Fixed fragmented formulas in the repeated-string-match editorial steps (and synchronized the existing fixture). No statements, source files, starter code or independent practice solution bodies changed.
- Original source files remain byte-for-byte pinned and old approach IDs remain valid. All 509 lessons and 508 original source files are retained.
- Different or safer reference algorithms remain distinct, rather than falsely identifying an unverified original as a verified implementation.

## Representative findings

| Lesson | Source review |
|---|---|
| Count and Say | Complexity expressed by sum of generated term lengths; recursive stack is O(n), not exponential. |
| Substring hash | Single modular hash cannot prove equality. Two distinct lowercase strings, vemtjico and fmrvwwxk, collide under the source polynomial. |
| Rabin–Karp | Original linear hash scan accepts false matches on collision, and lacks empty-pattern handling. Verified practice reference checks actual contents. |
| Longest duplicate substring | Collisions are checked literally but first matching pair can violate lexicographic tie rule: cdcdabab returns cd instead of ab. |
| Repeated string match | Two repeat counts suffice for nonempty inputs; original needs empty-input guards. Virtual KMP reference guarantees linear time. |
| Happy prefix | Verified hashes can require quadratic verification, whereas LPS is deterministically linear. |
| Distinct echo substrings | Exact half verification is not enough if the deduplication set stores only a hash. The collision example below undercounts distinct echoes. |
| Z-function | Original uses inclusive [L,R] bounds; reference uses half-open bounds. Both are linear. Input copied by value affects space. |
| KMP and first occurrence | Clearly separate overlapping all-match scan from early-return first match. |
| Repeated substring pattern | Source lacks an empty-string guard before final LPS access. |
| Shortest palindrome | Separator is safe under lowercase-only input; final LPS gives longest palindromic prefix. |
| Length-five palindromic subsequences | Four-dimensional table has 726n integer cells plus nested-vector overhead and O(n) recursive stack; iterative pair-counter reference avoids this. |

### Concrete collision demonstration

With base 31 and modulus 1,000,000,007, both `vemtjico` and `fmrvwwxk` have polynomial hash 619225862. The original substring equality incorrectly reports equality, and the original Rabin–Karp reports a false match. The source echo routine returns 2 for `vemtjicovemtjicofmrvwwxkfmrvwwxk`; there are actually 3 distinct echo substring values. The independent reference returns the exact answer.

Original code is preserved for study and documented as written, not certified as universally correct.

## Install (Windows PowerShell)

Download the ZIP into Downloads, then:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Advanced_Strings_Approach_Review_Milestone_53_3_7.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/advanced-string-approaches/install.mjs
pnpm dev
```

The installer verifies prior file hashes and pinned source/fixture hashes, checks payload integrity, preserves unexpected local edits by refusing before application, creates a dated sibling backup and is idempotent. Merge unexpected local changes rather than overwriting them.

## Verify locally

1. Open http://localhost:5173/problem/astr-substring-hash?tab=solution and inspect the primary query method, required preprocessing helpers and related computeHash utility. The verified reference is separately selectable.
2. Open http://localhost:5173/problem/astr-longest-duplicate-substring?tab=solution; compare the original verified hash method with the suffix-array/LCP reference.
3. Open http://localhost:5173/problem/astr-distinct-echo-substrings?tab=solution; read the collision deduplication caveat.
4. Open http://localhost:5173/problem/astr-kmp?tab=solution; inspect LPS and overlapping matches.
5. Open http://localhost:5173/problem/astr-count-palindromic-subsequences-5?tab=solution; compare source memoization and iterative reference. Check both themes, navigation, source selection, copied code and legacy links.

```powershell
node --test scripts/advanced-string-approaches/advanced-review.test.mjs scripts/multi-approach/multi-approach.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

Optional native GNU g++ tests:

```powershell
node scripts/advanced-string-approaches/native-original-check.mjs
node scripts/advanced-string-approaches/native-reference-check.mjs
```

## Validation

104 active regression tests passed, including the original 2,796-fixture exact oracle and pinned source hash checks. GNU C++17 compiled all 43 original functions together with the original global constants, and 53 targeted defined-behavior observations matched the documented behavior, including incorrect collision/tie cases. Undefined-behavior edge cases are not deliberately executed. All 15 formatted standalone practice references compiled with C++20, warnings as errors and optimization, and passed 2,801 cases (45 authored samples, 2,751 prior extra fixtures and five new targeted cases). The installer passed clean, repeated, unexpected-local-edit refusal and post-install checks. These targeted tests are not exhaustive correctness proofs.

Full frontend build/lint and live browser verification remain pending in the installed environment. The previously documented unrelated legacy Arena assertion in scripts/production-foundation remains outside the active suite and has not been modified.
