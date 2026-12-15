# DSAverse — Content Milestone 2

Patch for UI Milestone 1. Extract into the project root, not into apps/web. Stop dev servers and back up/commit your current changes first. The patch replaces App.tsx and adds new source-library files and the importer. It does not replace package manifests, theme styles, backend, or routing infrastructure.

## Run on Windows PowerShell

```powershell
cd D:\DSAverse
node --test scripts/ingest-dsa/ingest.test.mjs
node scripts/ingest-dsa/ingest.mjs
pnpm dev
```

The importer clones the public Git repository into a temporary directory without checkout, reads only committed regular `.cpp` files in the 20 curriculum folders and removes the temporary clone. No code is executed. No API token or paid service is needed. It generates `apps/web/public/catalog/index.json` and `apps/web/public/catalog/sources/*.txt`; the whole generated catalog directory is replaced on each successful import. Do not put hand-authored files there. Expected count from the inspected tree: 508 (548 repository-wide, excluding 40 assignments/practice/other sources). Counts can change if main changes. Use `node scripts/ingest-dsa/ingest.mjs --source D:\DSA-CPP` with an existing local Git repository if network access fails; reads committed HEAD, not uncommitted edits. Refresh browser after imports. The GitHub link is pinned to the imported commit. The static catalog is served without backend/database/API calls. No additional npm dependency.

## Verify

- `/practice`: search Two Sum, filter by Graphs, select With lesson notes, paginate.
- `/learn/arrays`: open a source, check code and GitHub link, copy code, navigate previous/next.
- Ctrl+K: search Binary Search and select a source result.
- Check Bubble Sort, Two Sum, and Binary Search notes and review-question disclosure.
- Theme and original visualizer remain intact; check mobile layout.
- Stop servers, run `pnpm build`, `pnpm lint`; inspect staged files before committing.

## Scope and validation

Original source is displayed as text, not executed. Three manually authored pilot explanations are based on inspected versions of the corresponding files; re-review if the upstream files change. All other files are explicitly marked unreviewed. No grading, compiler, generated problem contracts, verified tests, account system or database changes. Public repository visibility is not a license; confirm rights and add appropriate licensing before public redistribution. Review the catalog for secrets or inappropriate content before publishing. Static counts in the pre-existing roadmap reflect the inspected snapshot; the source library shows live imported counts. If an import encounters invalid UTF-8 or oversized content it fails without replacing the prior catalog. Fixture tests cover path filtering, deterministic IDs/order, preservation of source, committed-only import, repeat import, deletion cleanup, and failure preserving previous data. TS/TSX syntax checked; full dependency build and browser integration require local verification. Actual remote cloning not exercised in this environment.
