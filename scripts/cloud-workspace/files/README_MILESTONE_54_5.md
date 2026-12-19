# Milestone 54.5 — Cloud Sync & State Reliability

This incremental update builds on 54.4. It adds the authenticated account workspace journal, drafts, custom cases, review/goal synchronization, conflict comparison, note recovery, explicit guest/legacy import, and backup/restore. No new production dependencies, GitHub changes, compiler-service changes, or destructive database migration.

## Required database migration

Stop the dev servers before installing. Back up your existing project and database. The ZIP's guarded installer stages code, checks the exact 54.4 baseline, backs up changed files and runs local regression tests. It **does not** run a database migration or deploy anything.

After successful installation, apply the new additive migration to the local D1 database used by your existing API. From the project root in PowerShell:

```powershell
pnpm.cmd --dir apps/api exec wrangler d1 migrations apply DB --local
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

The binding in the supplied configuration is `DB`. If you have customized it, verify the intended binding and database before applying. Run each command separately and stop if any fails. Keep the same browser origin/port. If using an existing remote database, back it up and apply the migration to that exact database as part of your own deployment process, then deploy the updated API and frontend. Local migration does not modify the remote database or configure OAuth.

If the API/database or GitHub OAuth is not configured, guest learning continues locally; signed-in workspace sync requires the updated API, migration, a valid authenticated account and an available connection. Account sync status reports service errors. No new credentials are required by the installer.

## What synchronizes

- Existing roadmap completion, bookmarks and notes continue using the existing account tables and field-level operations. Different fields merge, and the last server-accepted edit wins for the same field. The additive note trigger archives displaced nonempty notes; Account → Note recovery shows up to 10 versions per row and 500 recent versions per account. Restoring creates a normal new note edit.
- Learning activity uses the existing event IDs and local calendar dates. No historical dates are invented. Distinct Arena runs are merged by run ID; repeated same-day completion/review events are deduplicated. For a same-day review performed offline on two devices, the first server-accepted review is canonical. Latest review by local day determines the current schedule. Tracker history is bounded to the most recent 365 days/8,000 events plus latest per-lesson reviews on clients; the cloud retains a small UTC grace period and prunes older non-current events during writes. Offline dates are retained as originally recorded.
- Daily goal, Arena draft and custom-case documents are versioned. A server revision (not device clock time) is used for compare-and-set writes. An acknowledged upload never replaces a newer local edit. A differing cloud version and local edit are both preserved. On Account → Resolve cloud conflicts, click Compare versions, inspect or download both, then explicitly choose. The comparison is checked again before resolution. A backup of both versions is initiated before applying the choice; save it securely.
- Existing account-scoped 54.4 journal and goal keys are uploaded without deleting them. Historically unscoped Arena drafts/cases/run history remain in the original guest/legacy keys. To transfer them, sign in to the intended account and use Account → Import guest workspace. This copies missing local records only; existing local records are kept and differing cloud documents go to the conflict panel. No automatic attribution of legacy code to a GitHub account occurs. Guest checklist import remains separate and non-destructive.
- Arena drafts, test cases, run history, Monaco models and editor/console state are now account-scoped. Guest keys retain their existing spelling. Compiler run history (source, full outputs, result selection, undo buffers), UI layout, navigation section/filters and scroll state are device/tab-local; they are not uploaded as activity metadata. Legacy run history can be copied to the signed-in account on this device via the explicit import. The same account's changes travel across devices when signed in; interface preferences stay on the device.
- Local writes remain immediately available offline. Automatic synchronization runs after edits, on account entry, on focus/reconnect, and periodically while visible. Independent tabs coordinate sync via Web Locks when supported. New devices receive learning events and goal, plus a compact draft/case index; draft/case bodies load when their workspace opens or if already cached. A network failure, missing migration, quota or rejected response does not erase local records. Browser storage denial, tab closure with an unsaved in-memory edit, or clearing site data can still cause loss of unsynced local data. Check save warnings and download a backup before clearing or signing out.

## Backup & restore

- Download **device backup** to include accessible locally stored checklist data (including pending edits), learning records, goal, drafts, cases and local compiler history. Download **cloud backup** for synchronized checklist and workspace records, including cloud-only drafts not opened on the current device. The cloud export is a read of the live data, not a transactional point-in-time snapshot; avoid concurrent changes during export. Note-version archive is separately available in Note recovery. Keep both backups when there are unsynced changes.
- Backups are private JSON files, validated for format, scope and row/value bounds. Restore only into the same account scope. Restore missing values only; existing local and cloud records are protected, and any document conflict requires a decision. Old or unknown curriculum rows are not restored. Invalid data is left intact on disk. The backup may contain private notes, code, test inputs and outputs.
- Limits: cloud document value maximum 950,000 JSON UTF-8 bytes, 2,400 mutable records/32 MB per account; server event hard cap 20,000 after pruning. Existing local editing limits remain unchanged. Oversize/invalid values stay local and surface a warning. D1/browser quotas and network availability can limit synchronization. Backups larger than 50 MB are rejected by restore. Guest mode has no cloud writes.

## Verify

1. Stop server, install, migrate local D1 and restart. Sign in to the same account. Check the existing roadmap totals, bookmarks and notes. Copy legacy workspace records explicitly from Account if needed.
2. Change the goal and review a lesson. Edit a draft and custom cases, run the program and navigate away while it runs. Return to Arena and check its original code/results and revision state.
3. Open a second browser/profile and sign in to the same account. Confirm updated progress, journal/revision/goal and draft/cases when opening Arena.
4. Disconnect one browser’s network, edit a draft on both devices, reconnect. Compare both preserved versions and choose deliberately. Verify the choice reaches the other browser.
5. Export device and cloud backups. Select a backup to preview and restore only missing records. Check note recovery after changing a previously synced note.
6. Switch accounts and verify different drafts, test cases, activity and goal. Old guest records remain available in guest mode.

## Validation performed

Node/SQLite contract tests exercise authenticated API behavior, bounded validation, pagination, CAS, deduplicated activity, stale conflict comparisons, note archives, offline and lost acknowledgement recovery, account isolation, export/import and revision reset. The local Wrangler migration and Worker dry-run build are tested separately. Browser checks use two independent local browser contexts, actual account API through a SQLite fixture and the actual C++ browser compiler. The live user's GitHub OAuth, real remote D1 and deployment are not exercised or modified. Existing non-blocking bundle-size and Fast Refresh warnings remain.
