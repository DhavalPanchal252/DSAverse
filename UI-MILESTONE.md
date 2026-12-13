# DSAverse — UI milestone 1

This patch is for the existing React + TypeScript + Vite frontend in `apps/web`. It does not replace the backend, workspace files, or existing package manifests. Install `react-router@7` in the web application before building.

## Features
- Responsive landing page and navigation, persistent light/dark theme and Ctrl/Cmd+K curriculum search.
- Twenty module cards, topic and level filtering, individual module overview pages and original repository links. Counts refer to 508 C++ source files in the core curriculum, not verified exercises.
- Bubble sort trace with validated input (2–12 integers, 1–99), comparisons/swaps, play/pause, previous/next, reset, speed control and step slider.
- Local explored-module tracking with a clear action. No accounts or synchronization.
- Practice catalog preview with three repository references; no compiler or grading.
- API health check using the existing `/api/health` Vite proxy. Learning features remain available if the API is offline.
- Not-found page, keyboard focus states, reduced-motion styles, and native modal search.

## Verify locally
From the workspace root:

```powershell
pnpm --dir apps/web add react-router@7
pnpm build
pnpm lint
pnpm dev
```

Check `/`, `/roadmap`, `/learn/sorting`, `/visualize`, `/practice`, `/dashboard`, and `/api/health` on port 5173. Search for graphs, filter Advanced, switch themes and reload, mark a module explored and reload, run the visualizer with `9, 2, 5, 2`, and reject `0, 1`. Open an invalid route to test the not-found page. Check mobile width and keyboard navigation.

The TypeScript source was syntax-transpiled and the standalone trace engine checked against 105 valid and 7 invalid inputs, including duplicates and sorted/reversed sequences. A full React build, lint, browser interaction and accessibility validation remain to be run in the user's actual workspace; no node dependencies were available in the artifact environment.

CSS uses native custom properties for this milestone to avoid unnecessary dependencies. Tailwind/shadcn integration, full content ingestion, verified lessons, sandboxed C++ execution, authentication, PostgreSQL and deployment are later milestones. No payment or external service is required for this UI patch.
