# DSAverse Milestone 26 — Bit Manipulation Part 2

Requires Milestone 25 installed. Stop the development server, commit local changes, and extract into the existing DSAverse root.

```powershell
node scripts/bit-manipulation-advanced/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/bit-manipulation. Adds ten lessons (279 → 289 total, 288 source-linked). Completes all 25 Bit Manipulation source files and 12 of 20 curriculum modules. Next: Sliding Window.

The installer appends content to `apps/web/src/arena/problems.ts` and updates catalog test counts in `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs`. It validates the predecessor marker, schema, IDs, source paths, and expected count anchors before writing. The three files are backed up in a sibling `DSAverse-bit-manipulation-advanced-backup-...` directory and restored if writing fails. Reinstallation is a no-op. No UI, compiler integration, progress keys, notes, or bookmarks are modified. No npm dependencies or paid services added.

## Included source-linked lessons

16. Single Number I — XOR cancellation
17. Single Number II — modulo-three bit masks
18. Single Number III — two unique values
19. Generate subsets using bitmasks
20. Binary exponentiation
21. XOR 1 through n
22. XOR an inclusive range
23. Divide two integers with shifts and subtraction
24. Minimum flips to alternating binary string
25. Missing binary string using Cantor diagonalization

All ten source filenames and implementations were inspected in the user's `DhavalPanchal252/DSA-CPP` repository, `12_bit_Manipulation`. Reference code was independently written in standard C++20. The upstream repository remains untouched.

## Arena decisions and improvements

- Single-number problems accept signed 32-bit inputs but use unsigned masks and an explicit signed-word decoder, including INT_MIN. Single Number III prints the two signed results in ascending numeric order (not bucket order).
- Subsets use increasing mask order and preserve each subset's input-index order. EMPTY represents the empty subset; literal | separates subsets so the whitespace-normalizing checker does not erase subset boundaries. n<=8 limits exponential output. Input values are distinct.
- Power uses signed 32-bit exponents, widened before magnitude conversion. Negative exponent uses reciprocal and 0^0 is explicitly defined as 1 for this exercise. Output is fixed six decimal places; rounded negative zero becomes 0.000000. The contract bounds magnitude to 1,000,000 and excludes values near a six-decimal rounding midpoint because the arena uses exact output, not numerical tolerance. This reduces platform rounding differences; the browser's floating-point runtime was not tested.
- XOR prefix/range use a 32-bit unsigned domain, including 0 and UINT32_MAX. L=0 is handled separately instead of allowing L-1 to wrap.
- Integer division uses a single descending 32-bit shift pass, no multiplication, division, or modulo in the algorithm, truncates toward zero, and clamps positive overflow (INT_MIN/-1) to INT_MAX. A zero divisor is outside the contract.
- Alternating binary string accepts empty and long binary strings without converting the whole sequence to a fixed-width integer.
- For finding a missing binary string, the output must be the canonical diagonal complement, not an arbitrary missing answer, to fit the exact-output checker. Duplicate rows are allowed. The diagonal work is O(n), and reading n rows of length n costs O(n²).
- Output-only checking cannot enforce algorithm choice, asymptotic complexity or banned operators. Additional fixtures are developer checks, not hidden online-judge tests.

## Verification

Optional native verifier (requires g++ on PATH or set $env:CXX to a C++20 compiler executable):

```powershell
node scripts/bit-manipulation-advanced/native-check.mjs
```

- All ten reference solutions compiled with strict C++20 flags (`-Wall -Wextra -Werror -pedantic-errors`); 3,902 native executions passed (30 public samples + 3,872 deterministic extra fixtures).
- Tests cover negative unique values, INT_MIN and INT_MAX, all mask orders through n=8, positive/negative and extreme exponents, full-word XOR endpoints, integer division sign and overflow, long alternating strings, and canonical diagonal construction. Fixtures checked against independent frequency maps, recursive subset generation, Decimal/numeric power, bit-count parity, and integer quotient oracles.
- Ten starter programs passed C++20 syntax-only tests. All 44 reconstructed curriculum/roadmap tests passed, including 25 unique Bit Manipulation source mappings.
- Repeat installation preserved the three edited file hashes and previous problems.ts bytes stayed unchanged as a prefix.
- The full local Windows checkout, lint, React/Vite build, browser/WebAssembly runtime and account UI are not verified here. Run the full local verification commands.
