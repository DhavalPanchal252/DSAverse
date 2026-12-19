# DSAverse 54.6.4 — Arena UX and Reliability Polish

Incremental frontend update for the exact installed Milestone 54.6.3. No new database migration, dependency, judge configuration, private test release, deployment, or GitHub operation is performed. Run code, Run samples, custom tests, progress and cloud synchronization remain independent of server submissions. Preview verdicts do not mark lessons complete.

## Install on Windows

Stop the dev servers. Back up your project (and any local database through your normal backup process). Extract the ZIP to a temporary folder. Copy only the included `scripts/arena-polish` folder into `D:\DSAverse\scripts`.

Run these commands separately in PowerShell, stopping on any error:

```powershell
cd D:\DSAverse
node scripts/arena-polish/install.mjs --check
node scripts/arena-polish/install.mjs
pnpm.cmd build
pnpm.cmd lint
pnpm.cmd dev
```

The installer checks exact prerequisite hashes and the payload, refuses unexpected local edits without modifying files, backs up replaced files, tests the installed project, rolls back its own file changes if a test fails, and is a no-op when reinstalled. Existing local data, notes, bookmarks, learning records, saved drafts, custom cases, local execution history and pending submission snapshot storage use their existing formats and keys. Do not clear localStorage/sessionStorage while installing. A browser reload is required to use the new UI.

## Improvements

- The problem guide's intrinsic grid tracks and nested details are constrained. Horizontal overflow is confined to the actual code blocks; prose and complexity labels wrap. Long C++ lines retain their original whitespace; keyboard users can focus and scroll the solution block.
- Problem, Hints and Editorial have separate vertical scroll positions per workspace/account, preserving the existing selected guide tab and open hint/solution preferences. The active guide tab inherits its previous vertical position once; the old horizontally shifted guide position is intentionally discarded. The previous free-code/source guide still retains vertical scrolling.
- The Monaco editor captures caret, forward/backward selection and both scroll axes synchronously, debounces only persistence, waits for real layout before restoring, and does not overwrite the saved position during disposal or when the editor is temporarily hidden. Explicit interaction takes precedence over delayed restoration. Existing per-workspace view keys, source paths and bounded live undo models are kept. After shorter external code changes, coordinates clamp to the new document; a position is not guaranteed to refer to the same semantic statement.
- Native section buttons remain accessible through Tab/Enter/Space; Left/Right and Home/End navigate within each section group. Scroll panes and code blocks can receive visible keyboard focus. Splitter keyboard controls are unchanged. Narrow screen toolbars, console sections, verdict details and footer wrap without widening the document.
- Server history shows loading, unavailable, empty and last-known results explicitly. A previous Accepted result cannot be mistaken for an available judge service. Recovery, sending, cancelling and pagination states have separate labels. Selected verdicts are announced politely; refresh indicates in-progress state. Code disclosures persist per account, problem and submission/recovery ID. The empty server history has a direct local History shortcut.
- All judge request validation, pending request identifiers, receipt reconciliation, private preview redaction and server limits retain their previous logic. Server judging remains disabled until independently configured and validated.

## Acceptance checklist

1. Open Roadmap -> Longest substring with at most K distinct characters -> Arena. Open Editorial -> Reveal complete C++ solution. Scroll the code block horizontally: the guide text and tab header must not move horizontally. Switch Problem/Editorial and return; each keeps its own vertical location.
2. Edit a long draft, leave the caret or a selection near the end, horizontally and vertically scroll. Open Roadmap then Arena; reload. Verify the same draft, selection and scroll position (within valid layout bounds). Switch problems and return. Your existing test cases and execution history stay intact.
3. Press Tab to focus guide/console section buttons or scroll regions, then arrow keys or Home/End to switch within each button group. Try narrow and wide windows and light/dark theme. Check the solution block remains individually scrollable.
4. With default judge disabled, click Submit: the Submissions tab explains availability without creating a server attempt. Run public samples and check local History as before. The History shortcut must return to local run history, not submissions.
5. If using your independently configured isolated judge later, test queued/accepted/wrong-answer/cancelled receipts, lost acknowledgement and same-request retry. Check that old verdicts show availability/stale status correctly, source disclosures persist, and no private failure counts or outputs are exposed.

See the included TEST_RESULTS.txt for executed checks. Browser state memory is tab-local and bounded, not a promise of cross-device caret or scroll synchronization. No actual Docker/gVisor execution, live GitHub OAuth flow, or production deployment certification is included; keep server judging disabled until your isolated runner is verified.
