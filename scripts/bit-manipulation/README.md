# DSAverse Milestone 25 — Bit Manipulation Part 1

Requires Milestone 24 installed. Stop the development server and commit local changes before extracting the ZIP into the existing DSAverse repository root.

```powershell
node scripts/bit-manipulation/install.mjs
$tests = @(Get-ChildItem scripts -Recurse -Filter '*.test.mjs' | ForEach-Object { $_.FullName })
node --experimental-strip-types --test $tests
pnpm lint
pnpm build
pnpm dev
```

Open http://localhost:5173/learn/bit-manipulation. Adds 15 problems (264 → 279, of which 278 are source-linked). Bit Manipulation now has 15 of its 25 source files covered; 11 out of 20 curriculum modules are complete. The split groups the foundational operations and bit flips in this installment; the remaining 10 source files will be covered together in Part 2.

The installer appends to `apps/web/src/arena/problems.ts` and updates test count anchors in `scripts/problem-content/content.test.mjs` and `scripts/roadmap/sheet.test.mjs`. Checks predecessor/schema markers, duplicate IDs and source paths, and every count anchor before modifying files. Creates a sibling `DSAverse-bit-manipulation-backup-...` backup and restores on write failure. Repeat install is a no-op. No UI, compiler, progress, notes or bookmark changes. No new npm dependencies or paid services.

## Source-linked lessons

1. Decimal to binary
2. Binary to decimal
3. One's and two's complement
4. Bitwise AND, OR, XOR, NOT and shifts
5. XOR swap
6. Check kth bit
7. Even/odd
8. Power of two
9. Set kth bit
10. Clear kth bit
11. Toggle kth bit
12. Set rightmost unset bit
13. Clear rightmost set bit
14. Count set bits
15. Minimum bit flips

All 15 exact filenames and corresponding source implementations were inspected in the user's `DhavalPanchal252/DSA-CPP` repository, `12_bit_Manipulation`. Reference programs are independently written with standard C++20. The upstream repository is unchanged.

## Arena contracts and decisions

- Use 32-bit unsigned words (uint32_t) for bit-pattern operations, with zero-based positions 0 through 31. Shift counts outside that range are outside the input contract. Right shifts are logical, left shifts discard overflow beyond bit 31, and unsigned operations wrap modulo 2^32.
- One's/two's complements are printed as unsigned decimal encodings of the full 32-bit bit patterns (the source prints signed interpretations; for example 5 gives unsigned 4294967290 and 4294967291 for bit patterns representing -6 and -5). The exercise explains the distinction explicitly.
- The operators exercise reads a variable shift count k rather than the source demo's fixed 1 and 2, outputting AND, OR, XOR, NOT a, a<<k, a>>k in that order.
- Decimal conversion handles zero, binary input accepts leading zeros and up to 32 bits. Parity uses signed 32-bit input and prints EVEN/ODD. Power-of-two accepts signed values down to INT_MIN and positive values up to UINT32_MAX, rejecting all nonpositive values before conversion.
- All-ones input to set-rightmost-unset is unchanged; zero to clear-rightmost-set is unchanged. XOR swap uses distinct variable storage, even if values equal. Popcount and bit flips use standard Kernighan bit clearing rather than nonportable built-ins.
- Output-only grading cannot enforce use of a specific bitwise operation or time complexity; additional fixtures are local developer tests, not hidden online-judge cases.

## Verification

Optional native verifier; requires g++ on PATH, or set $env:CXX to a C++20 compiler executable:

```powershell
node scripts/bit-manipulation/native-check.mjs
```

- 15 strict C++20 builds with `-Wall -Wextra -Werror -pedantic-errors`; 8,007 executions (45 public samples + 7,962 deterministic extra fixtures) passed.
- Fixtures include zero, one, all ones, bit 31, alternating patterns, powers of two and adjacent values, signed parity extremes, zero-shifts and shift 31. Independent bit-string and BigInt oracles verify output.
- All 15 starters passed C++20 syntax-only checks; 42 reconstructed curriculum/roadmap tests passed.
- Reinstall preserved SHA-256 hashes of every edited file. Prior problems.ts remains an unchanged byte prefix.
- The complete local Windows checkout, lint, Vite build, browser/WebAssembly runtime and account UI are not verified here. Run all local verification commands above.
