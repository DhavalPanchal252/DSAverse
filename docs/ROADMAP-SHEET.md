# DSAverse roadmap sheet — Milestone 7

## Install (Windows PowerShell)

Requires the previous UI, source catalog, Coding Arena and Milestone 6 problem-content installation. Compatible with the Milestone 5 account shell reconstructed from the released patches; the installer also recognizes the previous guest-only shell route. Stop dev servers and back up/commit any edits before extraction.

```powershell
cd D:\DSAverse
$zip = "$HOME\Downloads\DSAverse_Roadmap_Milestone_7.zip"
Expand-Archive -LiteralPath $zip -DestinationPath D:\DSAverse -Force
node scripts/roadmap/install.mjs
node --experimental-strip-types --test scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs
pnpm dev
```

Open http://localhost:5173/roadmap. No additional packages or service configuration required. If the catalog is missing, `node scripts/ingest-dsa/ingest.mjs` regenerates it. If the installer rejects a source anchor, don't overwrite manually; compare the local files with the backup and report the error. The installer performs anchor checks before writing; it backs up existing modified files in a sibling directory. It deliberately refuses to apply the patch twice.

## Features
- Existing 20 curriculum modules become accordion rows, with nested subtopic accordions based on actual repository folders. Flat basics and sorting files are split into simple groups; other flat modules use Problems & examples.
- All imported sources are listed, and curated problems are merged into their linked source row, so no double counting. Standalone problems are included as separate practice. With the original 508 core sources and 14 curated problems (13 linked), expect 509 rows. The actual catalog determines totals.
- Working standalone statement, hints and editorial views for complete problems, plus links to the existing coding arena and source viewer.
- Search, module/difficulty/status filters, expand/collapse all, self-reported per-row completion, per-group/module/overall progress, personal notes and bookmarks.
- Theme tokens and responsive table scrolling preserve the DSAverse design.
- All sheet state stays in browser localStorage, with guest and account-specific keys. This is not database-backed or synchronized across devices. It is not a secure vault on a shared computer. Cloud bookmarks and previous module-exploration progress remain separate. No verified scoring or automatic solved status.
- Original source-only items are not assigned fabricated difficulty, statements or editorials. No external video links are invented.

## Acceptance tests
1. Open the roadmap. All 20 module headings should appear; with a complete catalog, totals should reflect the imported source count and standalone problem(s).
2. Open Linked Lists, then open/close a subgroup. Open Arrays and read the Two Sum statement, editorial and practice workspace. Open a pending source and verify no fake links.
3. Toggle a checkbox; verify module, subgroup and overall counts. Refresh, check persistence. Add/edit a note and bookmark, use the bookmarked and completed filters.
4. Search `two sum`, then clear filters. Test Expand all / Collapse all. Test mobile-width horizontal table scrolling and both themes.
5. If using accounts, verify that sign-out and another account load separate sheet state; it should not sync across devices.
6. `pnpm build` and `pnpm lint`. The source model and installer were tested against reconstructed milestone source files, not a running copy of your Windows project. Full dependency-aware build and browser tests remain to be performed.

## Rollback
Stop dev server. Restore `apps/web/src/App.tsx` and `apps/web/src/arena/ProblemGuide.tsx` from the installer backup (printed in terminal); delete the newly added `apps/web/src/roadmap` directory only if you want to remove the patch files. No compiler or database files are edited.
