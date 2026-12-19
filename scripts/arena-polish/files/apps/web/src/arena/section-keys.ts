/** Shared keyboard behavior for the existing native, independently tabbable section buttons. */
import type { KeyboardEvent } from 'react'
export function sectionKeys(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
    event.key === 'ArrowRight' ? (index + 1) % buttons.length :
    event.key === 'ArrowLeft' ? (index - 1 + buttons.length) % buttons.length : -1
  if (next < 0) return
  event.preventDefault()
  buttons[next].focus({ preventScroll: true })
  buttons[next].click()
}
