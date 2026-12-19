# DSAverse 54.3.1 — Arena navigation and reliability

This incremental update applies to 54.3. It keeps the existing browser C++ toolchain and storage keys. It supersedes the 54.3 behavior that cancelled runs when switching pages.

## Returning to work

- The Arena sidebar item and general shortcuts on Overview and Practice resume the last valid problem, source file or free workspace for the current tab. A specific Solve link always opens the selected problem. Use Choose workspace → Free C++ playground to open the empty workspace route.
- The small return link above the title opens the previous page. Full lesson recalls the last lesson tab and approach. The Visualize shortcut recalls the selected algorithm. Trace playback returns paused. Back and Forward work independently of these links.
- The editor remembers its primary cursor or selection and horizontal and vertical position. During in-app navigation, the five most recently used Monaco models keep Undo and Redo while their contents match the draft. Reloading resets the undo stack.
- The selected case, expected output, current console section, inspected run, selected result, input disclosure, guide tab and expanded hints are restored. History and result panes keep independent scroll positions. A new run starts on its own results.
- Unsaved Roadmap notes remain in memory while switching pages in the same account session. Save the note before reloading or signing out. No change to checklist sync, authentication, bookmarks or completion.
- Confirm before loading a sample over existing tests. Disabling output checking preserves the expected text. A changed draft or test shows an earlier-run warning. Clearing history also clears the visible result.

## Storage and execution boundaries

Drafts, custom cases and run history use the existing browser-profile storage for this origin. Anyone sharing that browser profile can see them. They do not sync to an account. UI state uses bounded session storage. A different port, another browser, a closed tab, or clearing site data can change which state is available.

When another tab updates a draft or cases, resolve the conflict with Load saved or Keep my version. If storage is full or blocked, the tab keeps unsaved edits in memory and displays a warning. Copy any unsaved work before closing or reloading. History holds at most 10 runs per workspace, subject to the size limit. Long outputs use previews. With failed storage, recent run history is kept in memory for up to eight workspaces.

One compiler can run in each browser tab. It continues through in-app navigation. Starting another job asks before cancelling a running one. Reload or close stops execution. When the browser delivers pagehide, Arena records the interruption if storage allows. A browser crash cannot guarantee a final write. Runs never restart automatically.

Public examples and custom cases are practice feedback. They do not establish correctness against hidden tests. Limits remain 64 KiB UTF-8 source, 16 KiB per input, 32 KiB combined output per case, 180 seconds to compile and 5 seconds per case. Local WASI capabilities and C++ flags are unchanged.

## Verification

From the project root, run the focused checks with Node 22.19 or newer.

~~~powershell
node --test scripts/arena-workspace/arena-workspace.test.mjs scripts/arena-workspace/resume.test.mjs scripts/navigation-state/navigation-state.test.mjs
~~~

For a browser check, use the same origin as your existing drafts.

1. Filter the Roadmap for Binary search, edit a note, then select Solve. Edit several lines of code, expand a hint, add a named case and disable its expected output.
2. Visit Overview, Practice, Visualize, My progress and Account. Select Arena again each time. Verify the same problem, case, editor position and hint. Enable the check to recover the expected text. Return to Roadmap and confirm the filter and unsaved note.
3. Start a run and switch to Roadmap. Return to see the finished result. Run a second case, inspect the older result, then reload the page. Confirm that the inspected run and case survive. Check that Clear history empties Results.
4. Try explicit problem links, the free playground and an imported source. Check for independent drafts. Open an exercise in two tabs, edit one copy, and review the warning in the other.
5. In a narrow viewport, scroll to the editor, navigate away, and use Back. Confirm the same vertical position. Test in both themes.

The installer checks relevant suites on the local project. The broader review included the production web build, lint and Chromium with a guest API fixture and the real in-browser compiler. No new runtime dependencies are required.
