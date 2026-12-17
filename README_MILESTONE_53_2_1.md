# DSAverse — Milestone 53.2.1: Roadmap Alignment & Polish

Install on top of Milestone 53.2. This addresses the visual issues reported in the Roadmap screenshots, without changing learning content or functionality.

## Fixes
- **Column alignment:** every module and subgroup uses the same nine-column table template. Independent scroll containers reserve the same vertical scrollbar gutter even when their rows do not overflow. Modern browsers use `scrollbar-gutter: stable`; older browsers get consistent forced scrollbar allocation. Existing fixed action-column widths and the flexible title column stay intact.
- **Difficulty:** removed the decorative dot from the HTML and its CSS. Plain colored difficulty text, no background pill.
- **Search:** stronger scoped input styling now overrides the global field rules. There is one outer border and focus ring, with no nested field border or background. Search and native filters have identical 36px control heights.
- Consistent vertical alignment and tap-target sizes for resource icons, missing-link placeholders, notes, bookmarks, and coding actions; compact row spacing; fixed-width progress-counter slot.
- More descriptive accessible labels for checked and unchecked completion controls. Existing note focus, sticky headers, sync, filter and responsive behavior preserved.

Only `apps/web/src/roadmap/sheet.css` and `apps/web/src/roadmap/RoadmapSheet.tsx` change. No external links, lessons, database, account data, dependencies or statement/editorial page changes.

## Install

Stop the development servers, then run from Windows PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Roadmap_Polish_Milestone_53_2_1.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/roadmap-polish/install.mjs
pnpm dev
```

The installer expects Milestone 53.2, validates both original file hashes and patch contents, refuses to overwrite unexpected local edits, creates a dated sibling backup, and is idempotent.

## Verify in your actual browser

Open http://localhost:5173/roadmap. Expand Linked Lists (both Singly and Doubly Linked List) and compare their column positions. Then click Expand all to review all groups, including those with and without vertical scrollbars.

Test dark mode, light mode, browser zoom, narrow screens, focused search, external links, and notes. Difficulty should be text only.

An optional **read-only browser geometry check**, `scripts/roadmap-polish/check-layout.js`, is included. After expanding the groups, open that file in your code editor, inspect it, then use the browser DevTools Console (F12) to run its source. It measures every visible table's nine actual header cell widths, table origin, and usable width; checks for an inner search border, control height mismatches, and difficulty dots; and prints the result. It does not read account data or send anything over the network. Use both long and short groups, and repeat in each theme/viewport. No extra browser extension or npm dependency is required.

## Validation

56 automated tests passed (52 previous plus four targeted regression tests). The patch was tested on the recovered M53.2 source snapshot, including clean install, repeat install and refusal of a locally modified file. The browser checker also passes JavaScript syntax validation.

**The actual browser geometry and full Vite production build are not verified in this environment.** The included checker and local review are intended to verify them on the installed app before proceeding.

```powershell
node --test scripts/roadmap-polish/roadmap-polish.test.mjs
pnpm --dir apps/web build
pnpm --dir apps/web lint
```

## Rollback

The dated sibling backup printed by the installer contains the prior two files and rollback manifest. Restore those files to their original paths to return to Milestone 53.2. Account data and secrets are unaffected.
