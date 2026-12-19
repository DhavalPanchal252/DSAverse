# Milestone 54.4 — Learning Progress & Revision

The My progress page is now a learning dashboard, with checklist coverage, daily targets, streaks, an activity calendar, revision queue, recent practice outcomes and a saved/notes/completed library.

## State and accuracy

- Existing completion, bookmarks, notes, cloud account synchronization, navigation filters, sidebar preferences, editor drafts, custom cases, result selections, and Arena history retain their existing keys and behavior. No schema or dependency migration. If the optional 54.1 audit was skipped, the installer also applies its existing account-store recovery fixes to avoid discarding known checklist data on storage read failures.
- Activity events and daily targets are device/browser-local, scoped to the GitHub account ID (or guest). They do not sync across devices; guest activity is not silently merged into an account. Existing checklist/cloud sync remains unchanged. Use the same origin/browser profile.
- Earlier checklist completions have no recorded date. They enter the due queue, but do not backfill streaks, calendar activity, or goals. Activity starts with new actions after installation.
- Each first mark-complete action per lesson per local calendar day, terminal Arena run, and recall review is recorded. Repeated marking the same lesson complete on that day is deduplicated. Unchecking does not delete recorded historical learning activity.
- Daily goals count distinct known lessons with completion, recall review, or non-cancelled Arena execution that day. Free/imported workspaces can appear in activity and streaks, but are not distinct curriculum lessons. Activity is assigned on the local calendar date of the terminal run. A run started before the initial account identity resolves is not attached to a potentially incorrect account. Background runs retain the account captured at launch.
- Arena sample/custom verdicts are practice feedback only. No hidden-test verification, mastery score or success claims are fabricated. Unchecked executions and cancelled runs are excluded from evaluated passes. Topic signals use latest non-cancelled run per lesson in the last 30 days; a latest unchecked run is not evaluated.
- The revision queue includes bookmarked/completed reviewed lessons, recently attempted lessons (30 days), and previously rated lessons. Rate recall only after revisiting. Again schedules 1 day, Hard 2–14, Good 3–60, Easy 7–90; intervals adapt from the previous rating. Early/same-day duplicate reviews do not advance the schedule. Rating never marks a lesson complete. This is a simple adaptive heuristic, not a validated prediction of recall.
- Recent activity keeps up to 365 days and 8,000 entries, plus the latest review for each scheduled lesson. The bounded history means older activity/best streaks can age out. Activity records store metadata only, not source code, test inputs or outputs. Clearing Arena history or module-exploration history does not clear the separate learning activity journal. Clearing browser site data removes local and guest data.
- The dashboard's active section, search, filters, calendar range/date, revision selection, pagination and table scroll are held in the existing bounded tab-session navigation memory, account-scoped. They survive SPA navigation and reload in the same tab. They do not promise restoration after closing the tab or in another browser. Goal/review/activity records persist in local storage across browser restarts, unless the browser deletes or blocks site data. Storage failures surface a warning and retain pending activity in memory while the tab remains open.

## Verify after installation

1. Open My progress. Old completion and bookmark counts should remain intact, with no invented activity or streak.
2. Set a daily goal. Mark a new lesson complete and bookmark it. Return to My progress. Check goal, checklist and queue.
3. Filter the revision queue, open recall rating, then Practice. Return using the sidebar / browser Back. Check that the filters and expanded item are preserved.
4. Run samples in Arena and leave before execution finishes. Check the Activity log, then return to Arena to inspect the original result and draft.
5. Rate the lesson Good. Check that it moves to Upcoming, then reload. Confirm the next review date and the saved daily target. Switch to another account to verify its learning journal is separate.
6. Check narrow-screen layout, dark/light theme and sidebar collapse.

## Developer tests

Run `node --test scripts/learning-revision/revision.test.mjs`. The existing repository regression suite remains available. The update installer validates the exact baseline files, creates a backup, and automatically rolls back changed project files if selected regression tests fail. Run the full production build and lint after installation.

No external service is required for the local learning journal. Existing account/cloud access still depends on the configured DSAverse backend.
