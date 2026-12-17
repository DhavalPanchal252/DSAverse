import { getResourceLinks } from './resource-links'
import type { PracticePlatform } from './resource-links'

function YouTubeIcon() {
  return <svg aria-hidden="true" focusable="false" width="21" height="16" viewBox="0 0 24 18">
    <rect x="0" y="0" width="24" height="18" rx="5" fill="currentColor"/>
    <path d="m10 5 6 4-6 4z" fill="#fff"/>
  </svg>
}

function PracticeIcon({ platform }: { platform: PracticePlatform }) {
  return platform === 'leetcode'
    ? <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 3-8.1 8.1a4.5 4.5 0 0 0 0 6.4l3 3a4.5 4.5 0 0 0 6.4 0l2.7-2.7M6.4 11.1l3-3a4.5 4.5 0 0 1 6.4 0l2.7 2.7M10.5 14h10"/></svg>
    : <span className="sheet-gfg-icon" aria-hidden="true">GfG</span>
}

function Missing({ label }: { label: string }) {
  return <span className="sheet-unavailable" title={label} aria-label={label}>—</span>
}

/** Returns exactly two table cells, using the stable lesson ID. */
export function ResourceCells({ problemId, title }: { problemId: string | null | undefined; title: string }) {
  const { youtube, practice } = getResourceLinks(problemId)
  const platformName = practice?.platform === 'leetcode' ? 'LeetCode' : 'GeeksforGeeks'
  const videoLabel = `Watch ${title} on YouTube (opens in a new tab)`
  const practiceLabel = `Practice ${title} on ${platformName}${practice?.premium ? ' (Premium may be required)' : ''} (opens in a new tab)`
  return <>
    <td className="sheet-resource-cell">{youtube
      ? <a className="sheet-resource-link sheet-youtube" href={youtube} target="_blank" rel="noopener noreferrer" title={videoLabel} aria-label={videoLabel}><YouTubeIcon/></a>
      : <Missing label="No confirmed Striver video"/>}</td>
    <td className="sheet-resource-cell">{practice
      ? <a className={`sheet-resource-link sheet-${practice.platform}`} href={practice.url} target="_blank" rel="noopener noreferrer" title={practiceLabel} aria-label={practiceLabel}><PracticeIcon platform={practice.platform}/></a>
      : <Missing label="No confirmed external practice problem"/>}</td>
  </>
}
