# DSAverse 54.1.1 — Persistent navigation state

This is a focused UX update compatible with the 53.3.24 curriculum audit and 54.1 platform integration audit. It does not overwrite the curriculum, checklist/account data, compiler, database or dependency lockfile.

## Expected experience

- On the Roadmap, search and filter by module, difficulty and checklist status. Expand modules, collapse subgroups, and scroll the page or a problem table independently. Open a lesson (e.g. Deque), then use browser Back, Forward, the lesson's Roadmap breadcrumb or the sidebar. The list restores its last filters, expanded/collapsed sections, outer scroll and each matching table's horizontal/vertical scroll.
- Practice and each module's reviewed problem list independently remember their query, filters and relevant table scroll. The original-source library also remembers its search, module filter and page number. Browser Back from a source restores the previous list.
- The My progress legacy module-exploration panel remembers whether it was open. Ordinary list-page navigation and browser Back/Forward restore page scroll; a newly opened detail route starts at the top. Query-only navigation preserves existing lesson-tab behavior.
- State survives refresh using bounded, validated browser session storage. If access is blocked or corrupt, defaults or in-memory state are used; it cannot survive a refresh when session storage is unavailable. Each tab uses its own latest list state. This is not a cross-device history or per-visit snapshot; browser tab closure can discard it. Old scroll records are evicted first, and a changed list or smaller viewport may clamp scroll to the available range.
- Unsubmitted note drafts, active simulation/playback, transient lesson hints/solution display modes, compiler run results and account sync are not part of this navigation cache. Existing saved notes, progress, bookmarks and code drafts continue working as before.

## Verification

Verified on Node 24.24.0, with the existing dependencies. TypeScript and Vite build passed; lint passed with the two pre-existing Workspace/LessonPage warnings.
- Five new dependency-free navigation tests passed.
- 207 existing current platform/curriculum regression tests passed.
- Actual Chromium production-preview browser checks passed for: Deque Back/Forward and Roadmap breadcrumb; expanded modules, collapsed groups and all four filters; independent inner-table scroll; refresh with 800ms delayed catalog; 390px mobile horizontal and vertical table scroll; Practice filters and page-two source list after opening a source; separate per-module state.
- Browser tests used a controlled guest API stub and real compiled UI. OAuth/deployment and cross-account sync were not tested here because this is a tab-local UI change.

## Manual check

1. Start DSAverse with `pnpm dev`.
2. Open Roadmap, expand C++ Basics and Standard Template Library, scroll to Deque.
3. Open Deque and press browser Back. The modules are still expanded, and the page is at the same position.
4. Open Deque again, and click the Roadmap breadcrumb. The same list state returns.
5. Filter Roadmap to Arrays, scroll within a table, open a problem and go Back. Check both the page scroll and table scroll.
6. Refresh the Roadmap: filters and expanded sections persist. Click Clear filters to return to the default controls.
7. On Practice, search, change filters, page into original sources, open a result and go Back. Your last list state returns.

Run the specific tests:

```powershell
node --test scripts/navigation-state/navigation-state.test.mjs
```
