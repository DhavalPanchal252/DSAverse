# Workspace refinement — milestone 9

Requires DSAverse workspace design v8.1 and Roadmap milestone 7. Works with guest-only and Accounts milestone 5 variants. Stop development server; commit/back up local changes; extract ZIP to the project root; run `node scripts/refine/install.mjs`. No package changes. Installer checks recognizable source anchors before writing and stores originals in a timestamped sibling backup directory. Do not run twice. If a local source is unsupported, no application files are written; share the installer error instead of forcing replacement. To roll back, copy the original files from the printed backup to their original paths, and delete the two new files `apps/web/src/LearningWorkspace.tsx` and `apps/web/src/arena/Splitter.tsx` (or restore your pre-update Git commit). Existing browser storage is unchanged.

## What's changed
- Compact roadmap with local scroll and sticky headers in expanded tables.
- Practice table: title, topic, difficulty, local completion status, editorial and practice links. Filters use the actual reviewed problem set; raw source library stays separate.
- Overview and dashboard derive checklist counts, notes, bookmarks and next lesson from `buildSheet`, `parseState`, `storageKey`. Account-local sheet state remains scoped to account ID. Old module exploration history and cloud controls remain under a separate disclosure. No fabricated dates or solve results; checklist marks are self-reported. Cloud bookmarks and sheet bookmarks remain separate.
- Desktop arena fills available viewport (width >900 and height >=620); description and output scroll internally. Drag separators or focus them and use arrow keys (Home/End for limits). Focus mode hides app navigation. Narrow/short screens use a stacked layout. Cloud save controls stay in the left panel. Compiler worker, Monaco configuration, and draft keys are unchanged.
- Nonnegative sorting arrays use bottom baseline; signed inputs retain centered baseline. No algorithm change.
- Health check refreshes every 30 seconds, ignores superseded requests, and cancels on unmount. Does not fix unavailable backend or proxy configuration.
- Replaces the shared workspace stylesheet rather than adding a ninth stylesheet. Earlier component CSS remains for compatibility; a complete component-style migration is not part of this patch.

## Verify
`node --experimental-strip-types --test scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/compiler/arena.test.mjs scripts/visual/engine.test.mjs`

`pnpm build` then `pnpm lint` then `pnpm dev`. Check dashboard counts against roadmap, bookmark/note persistence, practice filtering, splitter drag and keyboard, run custom input and samples, mobile and light theme. Verify both API endpoints using `Invoke-RestMethod http://127.0.0.1:8787/api/health` and `Invoke-RestMethod http://localhost:5173/api/health` while both servers run.

Validation in the authoring environment: reconstructed guest and account variants installed; six TSX files syntax checked per variant; 21 existing regression tests passed on guest; Chromium CSS fixture (not actual React/Monaco) passed 10 viewport/theme checks. Full dependency-aware build, React interactions, and actual browser compilation require local verification.
