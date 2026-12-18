# DSAverse 54.1.3 — Remove the lesson archive link

Requires 54.1.2 Roadmap Source Cleanup (with 54.1.1 Persistent Navigation State).

The reviewed lesson page is the one place to learn a problem. The previous "Original file archive" resource link still opened the legacy internal /source/:id page, duplicating the lesson experience. This update removes that link on every lesson tab.

- Study resources contains only available YouTube and LeetCode/GeeksforGeeks links.
- When neither external resource exists, no empty Study resources block is rendered. Solution expands to fill the layout; Statement/Hints/Editorial keep their on-page navigation. A single sidebar section uses the full sidebar width on tablet/mobile.
- Original C++ stays in Solution → GitHub source → Full original file where applicable, with source-specific notes and the pinned external Open on GitHub link. Practice reference stays separate in the same Solution tab. Statement, hints, editorial, approaches, sample contracts and Arena behavior are unchanged.
- Practice's intentional source archive, existing direct /source/:id URLs, raw source files and the fallback for future source-only lessons remain intact. We remove the duplicate lesson-page navigation, not any original files.
- No curriculum, progress, navigation-memory, dependency, database or GitHub changes.

Verification: 207 current regression tests plus nine navigation/source-cleanup tests passed; TypeScript/Vite build passed; lint passed with two pre-existing warnings. Actual Chromium checks (guest API stub) covered all four tabs for Solid square of stars, original and reference code, external resources, a source-backed lesson without external resources, full-width Solution, tablet/mobile layout and the preserved direct archive. No actual OAuth/deployment test.

Manual check: open Solid square of stars, switch to Solution and verify "Original file archive" no longer appears. Select GitHub source and Full original file. On /problem/recursion-sort-stack?tab=solution, check that there is no empty Study resources panel and the Solution uses the full width.
