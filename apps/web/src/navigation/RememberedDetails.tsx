import type { ComponentPropsWithoutRef } from 'react'
import { isBoolean } from './session'
import { useSessionState } from './useSessionState'

type Props = Omit<ComponentPropsWithoutRef<'details'>, 'open' | 'onToggle'> & {
  memoryKey: string
  initiallyOpen?: boolean
}

export function RememberedDetails({ memoryKey, initiallyOpen = false, ...props }: Props) {
  const [open, setOpen] = useSessionState('details:' + memoryKey, initiallyOpen, isBoolean)
  return <details {...props} open={open} onToggle={(event) => setOpen(event.currentTarget.open)} />
}
