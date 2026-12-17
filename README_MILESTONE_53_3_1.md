# DSAverse — Milestone 53.3.1: Dedicated Solution Tab

Apply this incremental patch after Milestone 53.3 (Problem & Editorial UI).

## Changes
- Four tabs: Statement, Hints, Editorial, Solution. Solution is beside Editorial and directly addressed via `?tab=solution`. Left/right/Home/End keyboard navigation and browser history use the same route.
- Editorial contains the authored approaches, complexity, dry run, mistakes, and source notes. A short navigation action opens the Solution tab instead of embedding the full solution.
- Solution opens a dedicated read-only C++ code viewer with syntax colors, line numbers, scrollable long code, optional line wrapping, and Copy code. No extra reveal click is needed because selecting Solution is intentional.
- Formatted view expands compact statements and obvious control/function blocks, with consistent indentation and whitespace. Original view preserves authored code byte for byte; the Copy code button copies the currently selected view exactly. If no changes are needed, or the formatter is conservative about unsupported syntax, the view selector is omitted.
- Formatting is a dependency-free, whitespace-only presentation transformation, not a full C++ parser or clang-format replacement. It checks significant lexical tokens and falls back for unsafe constructs, including raw strings, non-include directives, multiline comments, line continuations, and location-dependent macros.
- The separate code palette works in both existing themes. Line numbers are excluded from the explicit Copy code action. Code wrapping does not change the text.
- Existing lesson content, original C++ sources, Roadmap, progress, account sync, compiler and Arena's embedded guide are unchanged. No package or database changes.

## Install

Stop the dev servers (Ctrl+C). In Windows PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Solution_Tab_Milestone_53_3_1.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/solution-tab/install.mjs
pnpm dev
```

This guarded installer checks the expected prior files, verifies patch hashes, refuses unexpected local modifications, creates a dated sibling rollback backup, and is idempotent.

It changes four application files in apps/web/src/roadmap: LessonPage.tsx, lesson-model.ts, lesson-page.css, and the new solution-model.ts. The previous lesson regression file is updated for the intentionally new fourth tab, while keeping all unrelated cases.

## Verify locally

- http://localhost:5173/problem/dp-climbing-stairs?tab=solution
- http://localhost:5173/problem/two-sum?tab=editorial
- http://localhost:5173/problem/astr-kmp?tab=solution

Check in both themes and a narrow viewport. Click Solution, switch Formatted/Original, copy both, toggle Wrap lines, and verify browser Back/Forward and keyboard navigation. Confirm Editorial no longer shows source code, and its final button opens Solution. Confirm previous/next and progress still work. On a small screen, code scroll should remain inside the code viewer.

```powershell
node --test scripts/solution-tab/solution-tab.test.mjs scripts/lesson-ui/lesson-ui.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

An optional native smoke test (requires g++ or a suitable `CXX` executable) compiles one formatted solution per module plus representative compact solutions:

```powershell
node scripts/solution-tab/native-check.mjs
```

## Validation

71 automated tests passed (64 prior regression cases, with tab expectations updated, plus seven new tests). All 509 authored solutions passed the formatter's significant-token equality check; 507 had whitespace improvements. Both views of all 509 solutions reconstruct exactly from tokenized numbered lines. Native g++ compiled 25 representative formatted solutions and all 75 sample cases passed. Guarded clean install, repeat install, and refusal of modified files were checked.

The original lesson catalog, Roadmap route/table CSS, and embedded Arena guide are byte-identical to milestone 53.3. Neither a full Vite production build/lint nor a live browser layout review was available in this environment; verify locally before proceeding.
