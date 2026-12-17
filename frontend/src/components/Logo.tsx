import { useId } from 'react'
import { Link } from 'react-router-dom'

export interface LogoProps {
  /** Wrap the logo in a link to this route */
  to?: string
  /** Height of the mark in px */
  size?: number
  /** Show the "CareerLink" wordmark next to the mark */
  showWordmark?: boolean
  className?: string
}

/** Two linked nodes on an indigo gradient tile. Matches public/favicon.svg. */
export function LogoMark({ size = 28 }: { size?: number }) {
  // useId can contain characters that break url(#...) references, so keep it to safe ones
  const gradientId = `cl-logo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      className="logo-mark"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="0.55" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <circle cx="19.5" cy="16" r="5.25" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.75" />
      <circle cx="12.5" cy="16" r="5.25" fill="none" stroke="#fff" strokeWidth="2.75" />
    </svg>
  )
}

export function Logo({ to, size = 28, showWordmark = true, className }: LogoProps) {
  const content = (
    <>
      <LogoMark size={size} />
      {showWordmark && (
        <span className="logo-wordmark">
          Career<span className="logo-wordmark-accent">Link</span>
        </span>
      )}
    </>
  )
  const classes = ['logo', className].filter(Boolean).join(' ')

  if (to) {
    return (
      <Link to={to} className={classes} aria-label="CareerLink home">
        {content}
      </Link>
    )
  }
  return (
    <span className={classes} role="img" aria-label="CareerLink">
      {content}
    </span>
  )
}

export default Logo
