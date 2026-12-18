# DSAverse 54.1.4 — Collapsible workspace sidebar

Requires 54.1.3 Lesson Archive Link Cleanup. This is a layout-only checkpoint before the Algorithm Studio redesign.

- The top bar includes an accessible Hide sidebar / Show sidebar button on every normal workspace route.
- Hiding navigation removes the entire sidebar column and allows the main content to use the newly available space, including at large screen sizes. The account, global search and theme controls remain available.
- The preference is saved immediately in this browser's local storage (expanded by default). It is independent of the lesson, progress and account data. Clicking Back or refreshing preserves the preference. If storage is blocked, the control still works in memory.
- Narrow screens use the same preference to hide or show the existing horizontal navigation. The design stays consistent in both themes.
- Arena's existing focus mode temporarily hides navigation without rewriting the saved preference. When navigation is already hidden globally, the redundant Arena focus toggle is omitted.

No curriculum, problem, account, compiler, navigation-memory, package, dependency, database or GitHub changes. 

Manual check: open Roadmap, expand a module and hide the sidebar with the top-bar button. Open a lesson, use Back, and confirm that the module state and sidebar preference remain. Reload and reopen the sidebar. Try Visualize, Practice and Arena. On a narrow viewport confirm that navigation can be recovered from the top-bar button.
