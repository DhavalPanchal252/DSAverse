# DSAverse

DSAverse is a web platform for learning data structures and algorithms in C++. Students can follow a roadmap, step through algorithms visually, and run C++ code in the browser.

The [curriculum](apps/web/src/curriculum.ts) groups **508 C++ programs into 20 modules** across three levels. The original implementations are available in [DSA-CPP](https://github.com/DhavalPanchal252/DSA-CPP).

## Learning workflow

1. **Choose a topic.** Follow the roadmap from C++ fundamentals and the Standard Template Library to graphs, dynamic programming, and advanced string algorithms.
2. **Trace an algorithm.** Open the visualizer and step through an example to see how the data changes.
3. **Practice in C++.** Solve a problem with sample tests or use the playground to experiment with your own input.
4. **Review your work.** Compare your approach with the source library, save notes, and revisit problems from the dashboard.

## Quick start

Install Node.js 22.19.0 or later and pnpm 12.29.0. Run these commands from a terminal.

```sh
git clone https://github.com/DhavalPanchal252/DSAverse.git
cd DSAverse
pnpm install
pnpm --dir apps/api exec wrangler d1 migrations apply dsaverse --local
pnpm dev
```

Open [DSAverse](http://localhost:5173) and select the [roadmap](http://localhost:5173/roadmap). To verify that the API is running, open the [health endpoint](http://localhost:8787/api/health) and look for `"status": "healthy"`.

The web server uses port 5173 and forwards requests under `/api` to the local Worker on port 8787. Both ports must be available. The web development and build scripts automatically prepare the browser compiler assets.

### Optional GitHub sign-in

You can explore the curriculum without configuring OAuth. To test sign-in and account sync locally, create a GitHub OAuth app with these settings.

| Setting | Local value |
| --- | --- |
| Homepage URL | `http://localhost:5173` |
| Authorization callback URL | `http://localhost:5173/api/auth/github/callback` |

Copy [apps/api/.dev.vars.example](apps/api/.dev.vars.example) to `apps/api/.dev.vars`, set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`, and restart the API. Keep the credentials out of version control.

## Architecture

| Component | Implementation | Responsibility |
| --- | --- | --- |
| [Web application](apps/web) | React, TypeScript, Vite, React Router | Roadmap, lessons, visualizations, and learning dashboard |
| [Browser compiler](scripts/compiler) | BrowserCC, WebAssembly, WASI | Prepare the compiler assets used by the Monaco editor workspace |
| [API](apps/api) | Hono on Cloudflare Workers | GitHub authentication, workspace sync, progress, and judge endpoints |
| [Database](apps/api/migrations) | Cloudflare D1 | Store account and learning data |

The playground runs C++ in the browser. Server-side judging requires a separately configured runner. Starting the local web app and API alone does not start that runner.

## Development commands

Run these commands from the repository root.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the web app and API together |
| `pnpm dev:web` | Start the Vite server |
| `pnpm dev:api` | Start the local Cloudflare Worker |
| `pnpm compiler:prepare` | Refresh generated compiler files in `apps/web/public/compiler/` |
| `pnpm lint` | Check the web application with Oxlint |
| `pnpm qa:integration` | Run platform and curriculum regression tests |
| `pnpm qa:smoke` | Check HTTP responses while both development servers are running |
| `pnpm build` | Type-check and build the web application |

## Verification

After making changes, run `pnpm lint`, `pnpm qa:integration`, and `pnpm build`. With `pnpm dev` running, open another terminal and run `pnpm qa:smoke`.

For compiler changes, also open the [playground](http://localhost:5173/playground), run a small C++ program, and check its output. The HTTP smoke test checks delivery of compiler files without executing a C++ program.
