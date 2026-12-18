# DSAverse 54.1.6 — Compact workspace navigation rail

Requires 54.1.5 Premium Workspace Navigation.

- Collapse on desktop switches the existing workspace sidebar into a 60px icon rail instead of hiding it completely. DSAverse's brand mark, all six real page destinations, the expansion control, repository link, and account avatar remain accessible.
- The active destination retains the DSAverse amber treatment. A viewport-positioned tooltip identifies each icon on pointer hover and keyboard focus, without being clipped by the rail's scroll area.
- The normal expanded sidebar remains available from the rail's expansion control. The user's existing device-local sidebar preference is retained across pages and reloads.
- At widths of 900px or below, collapse still hides navigation completely and the sticky topbar control restores the existing mobile navigation grid.
- Arena's Focus mode still removes the entire desktop navigation, including the rail, temporarily. Exiting Focus mode restores the user's saved expanded or compact state.
- The repository action now sits above the account avatar/card so account access anchors the bottom of both desktop states.

No changes to curriculum, account progress, compiler, dependencies, databases or GitHub. Existing lesson and roadmap state are preserved.

Manual check: collapse from Roadmap, hover or keyboard-focus a navigation icon, and navigate directly to Visualize, Practice, My progress and Account without expanding. Refresh and open a lesson and go Back. In Arena enter and leave Focus mode. On a narrow mobile viewport verify the topbar control restores all six destinations.
