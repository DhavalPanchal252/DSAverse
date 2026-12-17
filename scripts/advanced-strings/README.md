# DSAverse — Milestone 50: Advanced Strings (Final curriculum milestone)

Prerequisite: the completed Dynamic Programming Part 8 (DP squares) curriculum. This is the corrected Milestone 50 content package; the earlier Advanced Strings package was numbered 48. The previously supplied audit and integration packages are separate and not needed to install this curriculum. Stop the development server and commit/back up your project. Extract this incremental ZIP into the existing DSAverse root. In PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Advanced_Strings_Milestone_50_Verified.zip" -DestinationPath D:\DSAverse -Force
node scripts/advanced-strings/install.mjs
node --experimental-strip-types --test scripts/advanced-strings/advanced-strings.test.mjs
node scripts/advanced-strings/verify-roadmap.mjs
node scripts/problem-content/coverage.mjs
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/roadmap, expand Advanced Strings, and refresh if needed. It should show **15 ready · 0 source only**. Read, View and Solve should appear for every problem; the completion indicator can still be 0/15 because checkboxes track learner completion. Open http://localhost:5173/learn/advanced-strings for the module overview. The optional verify-roadmap script reads your actual generated catalog and uses the same roadmap model without changing contents or progress. If it reports missing paths, review the generated catalog; regenerate only if necessary.

## Completion

- 509/509 practice problems ready (494 before this milestone).
- 508/508 C++ source files in the 20 numbered curriculum folders mapped uniquely, plus standalone Array Sum.
- 20/20 curriculum modules complete. DP remains 58/58 and Graphs remains 58/58.
- 15/15 Advanced Strings sources covered.
- The repository's assignment/practice folders and standalone files outside the numbered curriculum are not part of the 508-source curriculum.

## Added lessons

| Original source | Practice lesson |
|---|---|
| 01_MinimumAddToMakeParenthesesValid.cpp | Minimum additions for valid parentheses |
| 02_CountAndSay.cpp | Count and say |
| 03_stringHash.cpp | Polynomial hashing — substring equality |
| 04_RabinKarpAlgorithm.cpp | Rabin–Karp pattern search |
| 05_LongestDuplicateSubstring.cpp | Longest duplicate substring |
| 06_RepeatedStringMatch.cpp | Repeated string match |
| 07_LongestHappyPrefix.cpp | Longest happy prefix — hashing |
| 08_DistinctEchoSubstrings.cpp | Distinct echo substrings |
| 09_Zfunction.cpp | Z-function |
| 10_KmpAlgorithm.cpp | KMP pattern search |
| 11_FindTheIndexOfTheFirstOccurrence.cpp | First occurrence of a pattern |
| 12_RepeatedSubstringPattern.cpp | Repeated substring pattern |
| 13_ShortestPalindrome.cpp | Shortest palindrome by prepending |
| 14_LongestHappyPrefixUsingLPS.cpp | Longest happy prefix — LPS |
| 15_CountPalindromicSubsequences.cpp | Count palindromic subsequences of length five |

Exact original paths and Git blob SHA values are recorded in source-map.json. all-source-map.json contains the 508 actual C++ paths of the original numbered curriculum from the repository tree, not placeholders. Source files are not modified. Every new lesson includes clear contracts, constraints, three public sample cases and explanations, hints, at least three approaches with time/space complexity, dry run, mistakes, prerequisites, compilable starter, and a portable C++20 reference solution.

## Contract and implementation decisions

- **Minimum additions for valid parentheses:** Explicit empty input support.
- **Count and say:** Complexity measured using actual term lengths.
- **Polynomial hashing — substring equality:** Literal verification removes hash collision errors; bound total compared lengths.
- **Rabin–Karp pattern search:** Verified Rabin–Karp bounds worst-case comparisons; explicitly handles empty pattern.
- **Longest duplicate substring:** Deterministic suffix array reference and explicit tie rule; original verified rolling-hash method also explained.
- **Repeated string match:** Virtual KMP avoids hash collisions and guarantees linear time.
- **Longest happy prefix — hashing:** Verified hash; length cap bounds worst-case verification.
- **Distinct echo substrings:** Exact ranks eliminate false matches and false deduplication in the original single-hash set.
- **Z-function:** Half-open Z-box and explicit empty output.
- **KMP pattern search:** Explicitly uses original empty-pattern-at-zero convention.
- **First occurrence of a pattern:** Early exit and empty-needle convention.
- **Repeated substring pattern:** Defines empty input as false.
- **Shortest palindrome by prepending:** Separator is safe because input is lowercase letters.
- **Longest happy prefix — LPS:** Separate LPS lesson for the separate source path; deterministic linear method.
- **Count palindromic subsequences of length five:** Original four-dimensional recursive memoization has large memory and depth. Center-based pair counting uses fixed 100-entry tables and 64-bit modular arithmetic.

Empty string input is represented by a single hyphen. Empty result strings or absent lists are represented by EMPTY, as stated per lesson. Boolean answers use uppercase YES/NO when applicable. Index outputs are zero-based; overlapping matches are included. The longest duplicate substring uses the lexicographically smallest tie to make automatic exact-output grading unambiguous.

## Verification

- 45 public examples + 2,751 deterministic extra fixtures = 2,796 cases. Covers exhaustive small binary strings, random strings, overlapping and absent patterns, empty tokens, tie cases, repeated characters, queries, real polynomial hash collision pairs, and maximum-length inputs. The independent exact fixture oracles use direct character operations, run-length grouping, literal substring comparison, pair enumeration, periodicity checks, and combinational counting.
- The corrected installer is tested against the reconstructed DP squares environment: all **108** Node tests passed, including the additional stale-comparator regression. The new real-catalog roadmap verifier passed against a fixture containing all 508 recorded source paths and rejected a fixture missing one Advanced Strings source. This fixture test is not a live browser check. The complete source-inventory test compares exact sets of 508 repository paths and validates all 20 module counts and 509 roadmap rows, without using placeholder sources.
- Verified repeat installation is a no-op, existing registry preserved as byte prefix, and missing Milestone 47 rejected before target changes.
- Native C++20 starter and reference verification:
```powershell
node scripts/advanced-strings/native-check.mjs
```
  Uses g++ on PATH or the CXX environment variable. All 15 starters are checked with strict warnings and all 15 solutions compiled using strict warnings and optimization. Each reference was executed against all its fixtures: all 2,796 executions passed.

## Installer and limitations

The installer adds the 15 lessons to apps/web/src/arena/problems.ts and updates the existing problem-content and roadmap count assertions. It verifies the DP squares marker, IDs, exact source mappings and expected count anchors before writing. It also detects the exact obsolete sample-count comparator from the earlier Coding Arena and repairs it when present; already-audited versions are left untouched. It writes a timestamped sibling backup and restores originals on write failure. No UI redesign, dependency changes, database migration, or student progress changes are included. If you installed the old Advanced Strings package, re-running this corrected installer is safe. Because the exact known sample-counter correction may change CodingArena.tsx, the old audit ZIP from the incorrect milestone sequence may require a refreshed installer; use the corrected sequence instead.

In the original validation, the complete original Windows checkout and browser/WebAssembly compiler were not available. In the December 17 verification pass, the installer and focused tests were rerun using the exact GitHub problem registry, roadmap/model/test sources and actual catalog. See VERIFIED-BASELINE.md for the separate results. Run the local lint, build and development commands above to verify full frontend integration. Curriculum completion does not imply production deployment, full UI QA or comprehensive browser security testing.
