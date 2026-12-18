/** Optional native verification of pinned originals, including known contract differences. */
import {readFileSync} from 'node:fs'
import {verify} from './native-reference-check.mjs'
const {files}=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/basics.json',import.meta.url),'utf8'))
await verify('original',files)
