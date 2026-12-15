import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve, dirname, basename, relative } from 'node:path';
const root = resolve(process.argv[2] ?? process.cwd());
const src = resolve(root, 'apps/web/src');
const workspace = resolve(src, 'LearningWorkspace.tsx');
const hook = resolve(src, 'learning-state.ts');
const app = resolve(src, 'App.tsx');
const guide = resolve(src, 'arena/ProblemGuide.tsx');
const read = p => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
function replace(s, before, after) {
  if (!s.includes(before)) throw new Error('Unexpected local source; no files changed: ' + before);
  return s.replace(before, after);
}
if (existsSync(hook)) throw new Error('learning-state.ts already exists; no files changed.');
const original = read(workspace);
const start = original.indexOf('export const LearningScope =');
const end = original.indexOf('function rowLink(', start);
if (start < 0 || end < 0 || !original.includes('export function useLearning()')) throw new Error('Unsupported workspace version; no files changed.');
const header = "import { createContext, useContext, useMemo } from 'react'\nimport { useCatalog } from './catalog'\nimport { buildSheet, parseState, stats, storageKey } from './roadmap/model'\n";
if (original.slice(0, start) !== "import { createContext, useContext, useMemo } from 'react'\nimport { Link } from 'react-router'\nimport { useCatalog } from './catalog'\nimport { buildSheet, parseState, stats, storageKey } from './roadmap/model'\nimport type { SheetRow } from './roadmap/model'\n") throw new Error('Unexpected imports; no files changed.');
const updated = [
 [workspace, "import { Link } from 'react-router'\nimport { stats } from './roadmap/model'\nimport type { SheetRow } from './roadmap/model'\nimport { useLearning } from './learning-state'\n" + original.slice(end)],
 [app, replace(read(app), "import { LearningScope, ProgressOverview } from './LearningWorkspace'", "import { ProgressOverview } from './LearningWorkspace'\nimport { LearningScope } from './learning-state'")],
 [guide, replace(read(guide), "import { useLearning } from '../LearningWorkspace'", "import { useLearning } from '../learning-state'")],
 [hook, header + original.slice(start, end)]
];
const backup = resolve(root, '..', basename(root) + '-fast-refresh-backup-' + new Date().toISOString().replace(/[:.]/g, '-'));
for (const [p] of updated) if (existsSync(p)) { const dest = resolve(backup, relative(root,p)); mkdirSync(dirname(dest), {recursive:true}); copyFileSync(p,dest); }
for (const [p,s] of updated) writeFileSync(p,s,'utf8');
console.log('Fast Refresh module split applied. Backup: ' + backup);
