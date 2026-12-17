# DSAverse Milestone 43 — Dynamic Programming Part 4 (Strings)

Requires Milestone 42 installed. Stop the dev server, commit or back up project files, and extract this ZIP into the existing root. PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -LiteralPath "$HOME\Downloads\DSAverse_Dynamic_Programming_Part_4_Milestone_43.zip" -DestinationPath D:\DSAverse -Force
node scripts/dp-strings/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/dp. Adds eleven practice-ready lessons, increasing 460 to 471 total problems (470 source-linked). DP now covers 35/58 source files. The 1D, grid, subsequence and strings groups are complete. Graphs remains complete (58/58). 18 of 20 modules are fully covered. Remaining: 23 DP and 15 Advanced Strings problems.

## New lessons

| Original source | Arena lesson |
|---|---|
| 25_LongestCommonSubsequence.cpp | LCS length |
| 26_LCSprint.cpp | Print LCS |
| 27_LongestCommonSubstring.cpp | Longest common substring |
| 28_LongestPalindromicSubsequence.cpp | Longest palindromic subsequence |
| 29_MinInsertionToMakeStringPalindrome.cpp | Minimum insertions to palindrome |
| 30_MinDelationToMakeSameString.cpp | Minimum deletions for equal strings |
| 31_ConvertStringAtoB.cpp | Insert/delete conversion |
| 32_ShortestCommonSupersequence.cpp | Shortest common supersequence |
| 33_Distinctsubsequences.cpp | Distinct subsequences |
| 34_EditDistance.cpp | Edit distance |
| 35_WildcardMatching.cpp | Wildcard matching |

All eleven original files in DhavalPanchal252/DSA-CPP/19_DP/4_DP_Strings were inspected. source-map.json records exact original paths and Git blob hashes, while all-dp-source-map.json retains the full 58-file inventory. Original repository files are unchanged. Each lesson includes a statement, explicit input/output contract, constraints, three public examples with explanations, hints, at least three approach explanations and complexity, dry run, common mistakes, prerequisites, starter and portable C++20 reference solution.

## Curriculum choices

- All strings use lowercase English letters with length at most 1,000; wildcard pattern additionally accepts ? and *. Input tokens are whitespace-separated; a single hyphen represents an empty string. This allows empty inputs without fragile blank-line parsing.
- LCS uses prefix-length indices and a rolling two-row length recurrence. The source recursive routine has a compile-breaking sxreturn typo; the arena solution is corrected and newly written.
- LCS and shortest common supersequence reconstruction use a full LCS table and an explicit canonical tie rule: take matching diagonals, move up only when the upper LCS length is strictly greater than the left length, otherwise move left. The supersequence appends skipped characters and remaining prefixes; both reverse the backward trace. This preserves the source example implementations' tie policy and makes exact-output judging unambiguous. If the result is empty, print EMPTY. Other mathematically valid optimal strings may fail the canonical-output contract, so the statement explicitly specifies the required trace.
- Longest common substring states reset to zero on mismatch; return the global maximum rather than the final cell.
- For LPS length, use LCS of a string and its reversal; arbitrary reconstructed LCS need not be a palindrome. Minimum insertions to palindrome equals n−LPS. Deletions to make strings equal and insert/delete-only conversion both use n+m−2LCS, but their operation semantics differ.
- Distinct subsequences count separate index selections, not distinct output texts. Use modulo 1,000,000,007 to prevent integer overflow. One-array reference scans target positions downward so one source index cannot be selected twice; empty target has exactly one index selection.
- Edit distance allows replacement as a unit-cost operation, unlike insert/delete-only conversion. Wildcards match the whole text: ? matches exactly one letter and * zero or more. Empty text matches only all-star pattern prefixes (including empty pattern). Both use rolling rows.
- Iterative solutions remain within bounded time and memory. DP complexity excludes input storage; reconstruction needs the full table. Developer fixtures are not hidden judge cases.

## DP curriculum inventory

| Group | Ready / source files |
|---|---:|
| 1D | 6/6 |
| 2D/3D & grids | 7/7 |
| Subsequences | 11/11 |
| Strings | 11/11 |
| Stocks | 0/7 |
| LIS | 0/8 |
| MCM/partition | 0/6 |
| Squares | 0/2 |
| Total | 35/58 |

Next: DP Part 5 — Stocks (7 lessons).

## Installer behavior

Checks eleven unique IDs/source paths, Milestone 42 marker, duplicate IDs/mappings and prior central count anchors. Appends to apps/web/src/arena/problems.ts and updates scripts/problem-content/content.test.mjs and scripts/roadmap/sheet.test.mjs. Creates a timestamped sibling backup and restores it on write error. Reinstallation is a no-op. Earlier lessons, UI, dependencies, account state and progress are untouched.

## Verification

Optional native compiler verification (g++ on PATH or set $env:CXX):

```powershell
node scripts/dp-strings/native-check.mjs
```

33 public samples and 3,456 deterministic extra fixtures (3,489 total). Includes exhaustive short binary-alphabet pairs, exhaustive short patterns with literals/?/*, varied random strings, empty inputs, tie-heavy reconstruction, repeated letters, impossible matches, length-1,000 stress cases and a large binomial subsequence count. Python fixture oracles include bitset LCS, recursive string reconstruction, substring search, palindromic intervals, exact-count propagation, suffix edit costs and greedy wildcard retries. JS independently uses suffix LCS, substring diagonal scans, exact BigInt counts, forward edit relaxation, suffix wildcard DP and checks reconstructed strings for optimal length and subsequence containment.

All 80 reconstructed curriculum, ingestion, content and roadmap regression tests passed. Verified exact eleven new source links, previous 24 DP mappings, 58 Graphs mappings, complete DP manifest, unchanged earlier registry byte prefix, repeat-install hashes and missing-predecessor rejection without target modifications. All eleven starters passed strict C++20 syntax checks; all eleven references compiled with -Wall -Wextra -Werror -pedantic-errors; all 3,489 native executions passed.

Limitations: full local Windows checkout, pnpm lint/build, browser/WebAssembly runtime and account UI were not verified here. Run the local commands above.
