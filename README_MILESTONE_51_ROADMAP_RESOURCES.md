# DSAverse — Milestone 51: Roadmap resource links

This is an incremental patch for the 509-lesson curriculum after the verified Advanced Strings Milestone 50.
It is independent of the production-foundation installer. It is not a full repository or a deployment.

## What's new

Roadmap columns: Done | Problem / topic | Difficulty | YouTube | LeetCode / GFG | Practice | Source | Notes | Save.

- Selecting the problem title still opens its existing learning page (statement, hints and editorial).
- The YouTube icon opens a matching Striver/take U forward lecture, including shared lectures for fundamentals and patterns.
- The orange LeetCode icon opens a direct problem page. The green GfG icon is the fallback for matching practice on GeeksforGeeks. We prefer free exact LeetCode problems, then a suitable GFG exercise before a known premium-only LeetCode target. A known premium destination carries a tooltip.
- Each absent/unconfirmed resource is a non-clickable dash; no generic searches, fabricated links, or runtime requests.
- External links open a new tab, with accessible names, hover titles, and keyboard focus.
- Solve still opens the internal Coding Arena; C++ links, notes, bookmarks, completion, filters, all lesson content, and stable storage keys stay unchanged.
- All 509 registered lessons have explicit entries, including lessons without an external resource. New/unknown IDs also safely show dashes.

## Install (Windows PowerShell)

1. Stop the running Vite dev server if it is running.
2. Ensure your local repository has the **verified milestone 50 Advanced Strings** patch.
3. Open PowerShell:

```powershell
cd D:\DSAverse
git status
Expand-Archive -Path "$HOME\Downloads\DSAverse_Roadmap_Resources_Milestone_51.zip" -DestinationPath "D:\DSAverse" -Force
node scripts/roadmap-resources/install.mjs
```

If your downloaded ZIP is in another directory, change the archive path. The installer needs the actual 509-lesson registry (Node >=22.19 recommended by DSAverse).
It checks all payload hashes, the registry and exact roadmap anchors before changing application files.
If your roadmap has locally changed anchors, it stops without patching so you can merge deliberately.
It creates a dated backup outside the repo with original files and a rollback.json manifest. Running it again with the installed payload is a no-op.
The backup manifest lists which files to restore and which newly created files to remove if rolling back.

## Verify locally

```powershell
node --test scripts/roadmap-resources/resources.test.mjs scripts/roadmap/sheet.test.mjs scripts/problem-content/content.test.mjs scripts/advanced-strings/advanced-strings.test.mjs scripts/compiler/arena.test.mjs
pnpm lint
pnpm build
pnpm dev:web
```

Visit http://localhost:5173/roadmap. Check a problem title, a video icon, a LeetCode icon, a GFG icon, a dash, an internal Solve link, and an existing checkbox/note/bookmark. Test both themes and mobile/keyboard navigation.
When ready, review git diff and commit yourself; this package does not push or deploy anything.

## Coverage and source audit

| Resource | Rows |
| --- | ---: |
| Total curated lessons | 509 |
| Striver video links | 437 |
| Video dash | 72 |
| LeetCode | 269 |
| GeeksforGeeks | 115 |
| External practice dash | 125 |

The CSV `scripts/roadmap-resources/link-audit.csv` lists every stable problem ID, lesson, source path, mapped sheet candidate, URL and mapping basis. The static TS map is the runtime source of truth.
The mapping was built from related public A2Z datasets, compared with DSAverse titles, statements and selected exact input/output contracts, with additional official YouTube/LeetCode/GFG target spot checks. Related algorithm exercises may differ in external judge I/O or constraints (for example, a one-position left rotation can be practiced with the general left-rotate problem). Shared course videos may cover multiple lessons. Some independently authored concepts have no faithful external problem or confirmed Striver video, so those rows retain a dash.

Sources (third-party snapshots, not an official live Striver feed):
- https://github.com/Abhinav-143x/strivers-a2z-dsa-sheet-complete/blob/master/problems_fixed.json
- https://github.com/1kvsn/s-a2z-sheet/blob/main/site/data.json
- https://www.youtube.com/@takeUforward
- https://leetcode.com/problemset/
- https://www.geeksforgeeks.org/explore?page=1

The entire map has been checked for valid direct HTTPS URL syntax and stable IDs. The URLs are not guaranteed permanently available; not all were independently opened live. Platform page requirements, premium availability, and sheet links can change. No third-party problem statements or solutions are copied by this patch.

## Test results

Validated against the recovered 509-problem registry, actual catalog, and GitHub roadmap source. Only four application files are touched: RoadmapSheet.tsx, sheet.css, ResourceCells.tsx, resource-links.ts. The installation and repeat installation passed. The included test suite and existing curriculum/roadmap/compiler contract tests passed. Full Vite production build/visual browser testing must be done in your local checkout with project dependencies installed.
