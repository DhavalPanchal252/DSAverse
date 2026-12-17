# DSAverse — Milestone 53.2: Roadmap UI

Install on top of the **refined Milestone 53.1** (warm charcoal/ivory and amber). This is the Roadmap design update only; the individual statement/editorial page is deferred to the next milestone.

## Changes

- Compact Roadmap heading and combined progress strip with authentic completion, completed modules, saved problems, and sync status.
- Sticky glass filter toolbar on desktop and sticky table column headers within each scrollable group; solid fallback where backdrop blur is unsupported.
- Search, difficulty, module, and status filters keep full curriculum totals meaningful. Matching counts are separately displayed.
- Current-module highlight and one-click opening/scrolling of the next incomplete module. Expand/collapse all and individual groups remain available. Only open groups mount problem tables.
- Tighter rows, refined checkboxes, difficulty colors, and existing YouTube/LeetCode/GeeksforGeeks resource icons. All nine columns remain.
- Smaller-screen horizontal table scrolling with the Done column anchored; the toolbar becomes non-sticky on mobile to save space.
- Keyboard focus for scrolling regions, expandable controls, note-editor focus and return, and reduced-motion styling.

All 509 real curriculum entries, 20 modules, stable checklist keys, confirmed external links, internal practice and C++ source links, bookmarks, notes and synchronization are preserved. The statement/editorial component and shared Overview design are unchanged.

## Install

Stop existing dev servers using Ctrl+C. Download the ZIP to Downloads, then use Windows PowerShell:

```powershell
cd D:\DSAverse
Expand-Archive -Path "$HOME\Downloads\DSAverse_Roadmap_UI_Milestone_53_2.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/roadmap-ui/install.mjs
pnpm dev
```

Open http://localhost:5173/roadmap and check both themes. Expand the current module, try search (for example, "two sum"), filter by status/difficulty, scroll the table, and test notes and bookmarks. Check the external resource icons as well.

The installer validates the refined 53.1 baseline, payload hashes, and expected original files. It refuses to overwrite locally modified files, creates a dated sibling backup, and supports repeat runs. No new dependencies or database migrations are required.

## Validation

52 automated tests passed (the preceding 46 plus six new Roadmap tests). See `scripts/roadmap-ui/validation.txt`. The tests use the actual imported catalog and check full progress while filtered, real row identity, next module, status filters, all nine columns, note actions, glass fallbacks and responsive/sticky rules. Installer clean installation, idempotence and rejection of a local edit were verified. Only the Roadmap component, style sheet and presentation helper differ from the previous snapshot.

Live visual appearance, keyboard interactions in a real browser, and the dependency-aware Vite production build are not verified in this workspace; review them locally.

```powershell
pnpm --dir apps/web build
pnpm --dir apps/web lint
node --test scripts/roadmap-ui/roadmap-ui.test.mjs
```

## Rollback

The dated sibling backup printed during installation contains the previous versions of the two replaced files and a rollback manifest. Restore those two files and remove only the newly added path listed in the manifest. Keep account data, local secrets and database files untouched.
