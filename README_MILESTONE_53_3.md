# DSAverse — Milestone 53.3: Problem & Editorial UI

This is an incremental frontend patch for the refined warm/amber theme and Milestone 53.2.1 Roadmap polish. It upgrades the standalone /problem/:id route, not the embedded problem guide in Coding Arena.

## Changes

- Quiet, readable lesson header, plain difficulty text, module breadcrumb, position within the current module, and a single Open in Arena button.
- Statement, Hints, and Editorial stay on one route. Tabs use the existing URL parameter for direct links, support arrow/Home/End keys, and respond to Back/Forward. Statement is the default.
- Structured statement, prerequisites, input/output, constraints, and examples. Copy buttons preserve the exact text—including trailing whitespace—of sample inputs and outputs.
- Collapsed progressive hints and collapsed full C++ solution; authored approaches, time/space complexity, dry runs, common mistakes, and original source cautions remain intact.
- Dependency-free lexical C++ syntax coloring (not a full C++ parser) with separate, contrast-checked palettes for both themes; long code scrolls inside its own block.
- A sticky contents rail on wide screens; study links use the existing audited resource mapping and are shown only where available.
- Previous/next lesson navigation stops at the module boundary. Save and completion use the original account/guest progress keys.
- Responsive single-column reading and examples on small viewports; restrained blur for the sticky tabs, with opaque fallback.

No changes to the 509 authored lessons, external resource destinations, roadmap table styling, database schema, authentication, account sync, compiler, Arena guide, or dependencies. The standalone lesson styles only apply to .lesson-page.

## Install

Stop the development servers (Ctrl+C). Place the downloaded ZIP in Downloads and run:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Problem_Editorial_UI_Milestone_53_3.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/lesson-ui/install.mjs
pnpm dev
```

The installer works against the M53.2.1 source, verifies changed-file/payload hashes, preserves unexpected local edits by refusing to overwrite them, creates a dated sibling backup with a rollback manifest, and can be run repeatedly.

Four app files are involved: RoadmapSheet.tsx, LessonPage.tsx, lesson-model.ts, and lesson-page.css (all under apps/web/src/roadmap).

## Local visual and functional review

1. Open http://localhost:5173/problem/two-sum (or any problem title from Roadmap). Confirm the title, difficulty, progress, samples, and previous/next links.
2. Open Hints, expand one hint, and confirm other hints stay closed. Open the Editorial, which should show approaches, complexity, dry run and mistakes; the C++ solution starts collapsed. Open it and copy code.
3. Verify direct link http://localhost:5173/problem/two-sum?tab=editorial and browser Back/Forward. Try Tab, ArrowLeft, ArrowRight, Home and End using the tabs. Click the contents links and verify headings are not covered by sticky UI.
4. Check dark and light mode, long problem titles, long solution lines, and responsive layout at 1440, 1024, 768 and 375 CSS pixels. Code overflow should stay within its own block; no horizontal page scrolling.
5. Copy an example and paste into a text editor; verify no formatting changes. Open Arena and confirm the original sample input and compiler workflow still operate.
6. Save or mark a lesson complete, return to Roadmap, and verify the same state. Test guest and signed-in states separately. Verify external links only appear for mapped resources.
7. Run build/lint before committing the patch.

```powershell
node --test scripts/lesson-ui/lesson-ui.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

## Validation

64 automated checks passed in a recovered M53.2.1 snapshot (56 existing and eight new). Tests cover the actual 508-source catalog plus all 509 curated lessons, stable progress keys, navigation, URL/keyboard logic, exact syntax token reconstruction of every C++ solution, source bindings, code color contrast, and scoped responsive CSS. The guarded install, repeat install, and refusal of unexpected local edits were verified.

These checks are model, data, and source-level regression tests, not browser end-to-end tests. The full Vite production build, lint, and visual layout were not runnable in the available environment; verify locally using the checklist above.
