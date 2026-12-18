# DSAverse 54.1.2 — Roadmap source cleanup

Requires 54.1.1 Persistent Navigation State (with or without the separate 54.1 integration update).

## Audit

The roadmap had two entries into the same learning content: its problem title led to the reviewed lesson, and the C++ column led to a legacy source archive page showing a guide and the raw repository program. The raw original and the runnable practice reference are intentionally different where the original uses hard-coded demonstrations, differs from the input/output contract, or is missing a valid implementation.

All 509 roadmap rows have reviewed lessons. Of them, 508 have original repository files and one (Array sum) is an independent practice lesson. All 508 raw catalog files in the review workspace matched the pinned originals in the Solution tab byte-for-byte. Of those, 505 have actual code, one is empty and two contain comments only. The audit tests allow newline-only CRLF checkout differences. Examples:
- Solid square of stars: original nested loops print a space after every star; the practice reference follows the normalized output contract.
- Deque: original hard-coded demonstration; reference reads an input sequence and additional front/back values.
- Gas station distance: original comment-only placeholder; reference implements the authored task.

## Changes

- Removed only the duplicate Source/C++ column from each Roadmap table.
- Eight columns remain: Done, Problem / topic, Difficulty, YouTube, LeetCode / GFG, Practice, Notes, Save.
- The title still opens the single reviewed lesson, Solution still offers GitHub source (including Full original file) and Practice reference, and Solve opens the Arena.
- Original source pages, URLs, pinned source bundles and raw source files are preserved. The lesson resource link now says Original file archive to distinguish it from the lesson.
- Future source-only rows retain the title link to their original file.
- Desktop title gets more usable width and the table's minimum width is reduced from 776px to 720px. Notes now span eight columns.
- Existing navigation state, account data, progress, bookmarks, curriculum, database and dependencies are unchanged.

## Verification

- 207 current platform/curriculum regression tests, five navigation tests and three new source-cleanup tests.
- TypeScript/Vite production build passed; lint passed with two pre-existing warnings.
- Real Chromium production-preview checks: eight columns; notes, completion, bookmarks and Solve links; exact full original and separate Practice reference for Solid square of stars; source archive shows identical code; comment-only original remains available; navigation state retained; at 390px the mobile 720px table scrolls internally and both axes survive Back.
- Browser checks used a guest API stub; no real account or deployment test.

Manual check: install, restart the development server, open Roadmap → Basics → Solid square of stars. Open Solution and switch between GitHub source and Practice reference. For mapped code choose Full original file; the Original file archive remains available from Study resources and Practice. Go Back and confirm filters/scroll persist and no Source column appears.

No source files were deleted. No GitHub writes.
