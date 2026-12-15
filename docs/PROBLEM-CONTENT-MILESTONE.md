# Problem content milestone 6 — batch 1

Requires the Coding Arena (milestone 3); also supports milestones 4 and 5 as originally distributed. Stop dev servers first, save local changes and extract this ZIP into the project root. It contains a guarded installer rather than replacement App.tsx or editor.ts files.

```powershell
node scripts/problem-content/install.mjs
node --experimental-strip-types --test scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs
pnpm dev
```

Open `/practice`, `/learn/arrays`, `/learn/sorting`, `/playground?problem=max-subarray` and any linked source page. The practice catalog is separated from the raw source library. Every curated problem has statement, input/output, constraints, three explained samples, hints, approach(s), dry run, complexity, common mistakes and a collapsible complete C++ solution. Run samples from the existing Coding Arena. The original C++ source is preserved and separately linked. Existing IDs, sample contracts and saved drafts for the original three exercises are retained. No dependency changes or Supabase migrations are needed.

The installer modifies only `SourceLibrary.tsx`, `arena/CodingArena.tsx`, `arena/problems.ts`, `scripts/compiler/arena.test.mjs` and adds the guide component and CSS. It checks source anchors and the original problems.ts SHA256 before modifying files. It backs up originals into a timestamped sibling folder outside the project. Restore from that folder if needed; remove the two newly added guide files if rolling back. If an anchor or hash fails, no source files are changed: merge manually using the files in `scripts/problem-content/files`. Do not reinstall over an already applied patch. Verify `pnpm build` and `pnpm lint` after applying. Browser WASM execution is not verified here.

Generate an exact coverage report after importing the original source catalog:

```powershell
node --experimental-strip-types scripts/problem-content/coverage.mjs
```

Coverage counts links, not verification of all original implementations. This batch has 14 practice problems, 13 linked original source paths, and 42 public examples. Other source files remain unreviewed and must not be labeled as complete practice problems. The new solutions are independently authored for standardized contracts, not copies or edits of the original repo files. The original source may have bugs or a different output format, explained where applicable. Some problems have only one natural approach. Complexity excludes storage of the input vector unless stated. Sample tests cannot enforce the requested algorithm or provide trusted grading.

## Validation

All 14 editorial reference programs compiled under native g++ C++20 with pedantic errors enabled, and matched all 42 sample outputs. Three content tests and the three earlier compiler tests passed. TypeScript syntax checks passed. Full dependency-aware React builds and actual browser compiler testing must be done locally. The platform uses no new paid service.

## Future content workflow

1. Inspect the exact source file and infer its intended topic; identify bugs, ambiguous contracts, duplicates and demonstrations versus actual problems.
2. Define an original, unambiguous statement and contract (including edge cases and complexity target).
3. Add the practice object and corresponding editorial in `apps/web/src/arena/problems.ts`, preserving stable IDs; add a sourcePath only when the topic matches the inspected file. Include all examples with explanations and a portable C++ reference solution.
4. Independently compute expected outputs, compile the reference implementation, run boundary cases, and review the explanation. Extend `content.test.mjs` for the new practice IDs and update its batch counts.
5. Update the topic selector in `ProblemGuide.tsx` when adding a new module. Generate the coverage report. Only publish complete entries as practice problems.

No original GitHub repository files are modified by this patch. Review rights/licensing for original repository material before public redistribution.
