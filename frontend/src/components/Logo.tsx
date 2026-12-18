import { Link } from 'react-router-dom'

export type LogoVariant = 'default' | 'light'

export interface LogoProps {
  /** Wrap the logo in a link to this route */
  to?: string
  /** Height of the mark in px */
  size?: number
  /** Show the "CareerLink" wordmark next to the mark */
  showWordmark?: boolean
  /** "light" is for dark or coloured backgrounds: white + light-blue instead of navy + blue */
  variant?: LogoVariant
  className?: string
}

/**
 * One link of the mark: a ring that opens towards the top right and runs out into a
 * 45° bar. The second link is the same shape turned 180°, so the two interlock.
 */
const LINK_PATH = 'M-43.5 -41.5A85 85 0 1 0 -27.9 91.1L94.2 -31L43.3 -31L-53.4 65.6A49 49 0 1 1 -70.3 -14.7Z'

// width / height of the mark's viewBox
const MARK_RATIO = 352 / 238

const MARK_COLORS: Record<LogoVariant, { left: string; right: string }> = {
  default: { left: '#0e263f', right: '#2364b4' },
  light: { left: '#ffffff', right: '#bfdbfe' },
}

/** Two interlocking links: navy on the left, blue on the right. Matches public/favicon.svg. */
export function LogoMark({ size = 28, variant = 'default' }: { size?: number; variant?: LogoVariant }) {
  const colors = MARK_COLORS[variant]
  return (
    <svg
      className="logo-mark"
      viewBox="-176 -119 352 238"
      width={Math.round(size * MARK_RATIO)}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path fill={colors.left} d={LINK_PATH} />
      <path fill={colors.right} d={LINK_PATH} transform="rotate(180)" />
    </svg>
  )
}

export function Logo({ to, size = 28, showWordmark = true, variant = 'default', className }: LogoProps) {
  const content = (
    <>
      <LogoMark size={size} variant={variant} />
      {showWordmark && (
        <span className="logo-wordmark">
          <span className="logo-wordmark-main">Career</span>
          <span className="logo-wordmark-accent">Link</span>
        </span>
      )}
    </>
  )
  const classes = ['logo', variant === 'light' && 'logo-light', className].filter(Boolean).join(' ')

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
