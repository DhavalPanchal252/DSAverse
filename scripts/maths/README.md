# Milestone 12 — Mathematics

Requires the installed Milestone 11 (STL). From the DSAverse project root, after extracting this ZIP:

```powershell
node scripts/maths/install.mjs
node --experimental-strip-types --test scripts/maths/maths.test.mjs scripts/stl/stl.test.mjs scripts/basics/basics.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs
pnpm build
pnpm lint
pnpm dev
```

Expected: 76 reviewed problems, 75 linked to the original 508 source files, 509 roadmap entries. All 9 Mathematics files are linked via exact source paths. Existing checklist keys, notes and bookmarks are not modified. The patch appends problems and editorials and updates two test expectations. Backups are created beside the project directory; repeat installation is a no-op. No dependencies are added.

## Lessons
- maths-count-digits
- maths-reverse-number
- maths-palindrome
- maths-armstrong
- maths-divisors
- maths-gcd
- maths-prime
- maths-prime-factorization
- maths-sieve

Each has a standalone input/output contract, three public samples, explanations, hints, approach comparisons where appropriate, dry run, common mistakes, starter and portable C++20 solution. Source programs remain unchanged. Reversal prints zero on overflow; negatives are not palindromes; gcd(0,0)=0; unique factorization of 1 prints NONE. Divisors are sorted and sieve counts strictly below n.

## Validation
Nine reference solutions compiled using g++ with -std=c++20 -Wall -Wextra -Werror -pedantic-errors and passed 394 executions (27 public examples plus 367 additional cases). All 28 Node regression tests passed against both reconstructed guest and account variants. To reproduce native checks if a C++ compiler is installed: `node scripts/maths/native-check.mjs` (optional CXX environment variable). These do not verify browser execution or a full dependency-aware React build. Run the build and try a few sample cases locally. No trusted grading is added.
