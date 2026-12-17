# DSAverse Milestone 20 — Strings

Requires Milestone 19 (Binary Search Part 2) installed. Extract into the existing DSAverse root. Stop the development server first. Run `node scripts/strings/install.mjs` from the project root. This adds 14 source-linked exercises, bringing the catalog from 186 to 200. It changes only `apps/web/src/arena/problems.ts`, `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs`. The installer checks the previous milestone marker, duplicate IDs/source paths and expected test anchors before writing. It backs up all three files in a sibling `DSAverse-strings-backup-...` directory and restores them if writing fails. Subsequent runs do nothing. Existing UI, compiler, progress keys, notes and bookmarks are not rewritten. Commit your existing work before installing.

## Verify in PowerShell (Node 22.17+)

```powershell
node scripts/strings/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

If a test reports an unavailable dependency or a source anchor mismatch, stop and inspect the exact error; do not overwrite local edits. A working local app can be opened at http://localhost:5173/learn/strings. Optional native verification (requires an installed C++20 compiler accessible as g++, or set `$env:CXX` to its executable):

```powershell
node scripts/strings/native-check.mjs
```

The native test runner compiles each reference with `-std=c++20 -Wall -Wextra -Werror -pedantic-errors` and checks the public samples plus additional cases from `extra-cases.json`. Those additional tests are local development fixtures, not hidden online-judge cases. Some deliberately large stress cases exceed the browser arena's input/output limits. The checker compares whitespace-normalized output; it does not enforce algorithm choice.

## Content and intentional grading contracts

All 14 source filenames were reviewed in `DhavalPanchal252/DSA-CPP`, `09_Strings/`. The original repository is not modified. New reference implementations are independently written and include the following decisions:

- Full-line input (including empty lines and spaces) where appropriate. The output sentinel `NONE` represents an empty result in string-returning problems, except rotation/isomorphism/anagram use `YES`/`NO`. Printable ASCII or lowercase English letters are specified per exercise; no Unicode grapheme support is implied.
- Reverse Words uses ASCII spaces as separators and normalizes output to single spaces. Largest Odd Number accepts decimal input without leading zeroes except `0`.
- Longest Common Prefix accepts empty words and zero words. Isomorphic Strings checks both directions and equal lengths. Rotation uses a KMP prefix table for guaranteed linear matching, including empty inputs. Anagram is case-sensitive.
- Frequency Sort orders descending by count and ascending ASCII value on ties. Roman numerals are guaranteed canonical in 1–3999. ATOI consumes one optional sign and digit prefix and clamps to signed 32-bit range.
- Count Substrings counts nonempty index intervals with exactly K distinct letters, including K=0; use a signed 64-bit count. Beauty ignores absent characters when finding the minimum. Longest Palindromic Substring uses the earliest starting index on ties, includes even centers, and returns NONE for empty input.

## Verification performed

14 reference solutions compiled with strict native C++20 compiler flags; 4,681 executions passed (42 public samples + 4,639 additional checks, including every Roman numeral from 1 to 3999). All 46 tests in a reconstructed guest-only project and all 50 tests in a reconstructed account-enabled project passed. Repeat installation was verified by SHA-256 checksums of the three modified files. Actual React/Vite build, lint and browser WebAssembly execution remain to be verified locally. No new npm dependencies or paid services are required.
