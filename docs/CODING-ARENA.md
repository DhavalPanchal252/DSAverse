# Coding Arena — Milestone 3

Apply over UI Milestone 1 and Content Milestone 2. The patch replaces App.tsx and SourceLibrary.tsx and adds arena files. Commit or back up local modifications before extracting. No backend configuration changes.

## Local setup (Windows PowerShell, from project root)

```powershell
pnpm --dir apps/web add -E browsercc@0.1.1 @bjorn3/browser_wasi_shim@0.4.2 monaco-editor @monaco-editor/react
node scripts/compiler/prepare.mjs
node --experimental-strip-types --test scripts/compiler/arena.test.mjs
pnpm dev
```

The prepare script copies the package's compiler assets to `apps/web/public/compiler/browsercc`. Add `/apps/web/public/compiler/` to your root .gitignore before committing. Run preparation after a fresh clone, as well as before `pnpm build`. Do not publish the generated assets without reviewing toolchain licenses and distributing applicable notices. The npm package versions for browsercc and the WASI shim were identified from upstream source manifests; package installation and browser testing are pending.

Navigate to `/playground`; default program adds two numbers. With input `2 3`, Run code should print `5`. Test `int main() { return 1; }` for nonzero exit, invalid syntax for compiler errors, `int main() { for (;;) {} }` for timeout, and Stop while compiling/running. Try all three practice tasks; the starter intentionally does not solve the problem. Each has 3 public samples. Use the Source Library's Open in arena button to load original code; drafts are per source/problem and saved in localStorage. Reset restores original starter. All execution is local; code is not sent to a remote compiler. The compiler is a Clang/WASI implementation, not GNU g++; GNU-specific headers such as bits/stdc++.h, threads, exceptions, interactive stdin and some other features may not work. Use standard includes and provide stdin before running.

## Architecture and scope

- Monaco is bundled locally; no CDN editor dependency. The route is lazy-loaded.
- Dedicated module Web Worker loads same-origin browsercc assets and compiles once for the selected run. WASI exposes only standard input/output/error; no host directory is mounted. Each sample gets a fresh WebAssembly instance.
- Main thread kills worker on Stop, route exit, or timeout; deadline is 180s for loading/compiling and 5s for each case. Input and source byte caps, 32KiB combined program output cap and linker 64MiB maximum program memory. Compiler itself requires substantial memory and is not strictly memory bounded; this is a practice prototype, not a hardened multi-tenant sandbox.
- Public sample comparison ignores whitespace differences, not case or token differences. No hidden tests or authoritative grading; the client controls its own results.
- Source files are left unchanged. No database or account system needed.
- Local browser proof of concept only. The compiler has large binaries (upstream reports clang.wasm about 43 MB and sysroot.tar about 29 MB), which exceed Cloudflare Pages individual asset limits. Production packaging/asset delivery, performance benchmarking and security review are not solved by this milestone. Do not deploy these large files to Pages as-is.

## Validation

The pure logic tests cover sample consistency, normalization and resource limit constants. TypeScript syntax checks do not replace a full dependency-aware type check. Actual npm downloads, Monaco/Vite build and WASM execution must be validated on the user's machine because the package registry was not reachable from the artifact generation environment.

Upstream references: https://github.com/BertalanD/browsercc and https://github.com/bjorn3/browser_wasi_shim.
