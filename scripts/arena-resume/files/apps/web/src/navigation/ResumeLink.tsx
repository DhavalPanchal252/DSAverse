import { Link } from 'react-router'
import type { LinkProps } from 'react-router'
import { resumePath } from './resume'

export function ResumeLink({ to, ...props }: LinkProps & { to: string }) {
  return <Link {...props} to={resumePath(to)} state={{ resume: true }} />
}
