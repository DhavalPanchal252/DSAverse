import { navigationMemory } from './session.ts'

const pages = new Map([
  ['/', 'Overview'],
  ['/practice', 'Practice'],
  ['/dashboard', 'My progress'],
  ['/account', 'Account'],
  ['/roadmap', 'Roadmap'],
  ['/visualize', 'Algorithm Studio'],
])

// Never save arbitrary query strings, OAuth values, external URLs or hashes as destinations.
export function destination(path: string, search = '') {
  const query = new URLSearchParams(search)
  const safe = new URLSearchParams()
  const add = (name: string, pattern = /^[\w.-]{1,128}$/) => {
    const value = query.get(name)
    if (value && pattern.test(value)) safe.set(name, value)
  }
  let label = pages.get(path)
  if (path === '/playground') {
    label = 'Arena'
    add('source', /^[a-f0-9]{24}$/)
    if (!safe.size) add('problem')
  } else if (path === '/visualize') {
    add('algorithm')
    if (!safe.size) add('topic')
  } else if (/^\/problem\/[\w-]+$/.test(path)) {
    label = 'Lesson'
    add('tab', /^(statement|hints|editorial|solution)$/)
    add('approach', /^[\w.:-]{1,200}$/)
  } else if (/^\/source\/[a-f0-9]{24}$/.test(path)) label = 'Source file'
  else if (/^\/learn\/[\w-]+$/.test(path)) label = 'Module'
  if (!label) return null
  return { label, href: path + (safe.size ? '?' + safe.toString() : '') }
}

function valid(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 512) return false
  const [path, search] = value.split('?')
  return destination(path, search)?.href === value
}

export function rememberPage(path: string, search: string) {
  const page = destination(path, search)
  if (!page || path === '/playground') return
  const memory = navigationMemory()
  memory.write('arena:return', page.href)
  if (path === '/visualize' || path.startsWith('/problem/')) memory.write('resume:' + path, page.href)
}

// Called only after the problem or imported source was resolved successfully.
export function rememberArena(id: string, source: boolean) {
  const query = id === 'playground' ? '' : (source ? '?source=' : '?problem=') + id
  navigationMemory().write('resume:/playground', destination('/playground', query)!.href)
}

export function resumePath(path: string) {
  const href = navigationMemory().read('resume:' + path, path, valid)
  return href.split('?')[0] === path ? href : path
}

export function returnPage() {
  const href = navigationMemory().read('arena:return', '', valid)
  const [path, search] = href.split('?')
  return path === '/playground' ? null : destination(path, search)
}
