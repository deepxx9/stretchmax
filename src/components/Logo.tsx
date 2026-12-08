import { useSettings } from '../lib/settings'

/**
 * The StretchMax wordmark. Three letters double as stretch poses:
 *   T = a person in a T-pose, A = downward dog (hips up, hands and feet down,
 *   head between the arms), X = a full star stretch.
 * Ink letters follow the text colour; the poses take the theme accent (--wm-accent).
 */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 174.2 28" className={`wordmark ${className}`} aria-hidden="true" focusable="false">
      <g className="wm-stroke wm-ink">
        <path d="M13.2 7.6C11.6 4.6 3.2 3.8 3.2 9.2C3.2 13.6 13.4 12.8 13.4 18.6C13.4 24.4 4.6 24.6 2.8 20.6M33.4 24V4H39.6C46 4 46 14 39.6 14H33.4M39.4 14L45.4 24M60 4H49.4V24H60M49.4 14H58M63.6 4H75.6M69.6 4V24M91.2 7.6C88.6 3.6 79.2 3.2 79.2 14C79.2 24.8 88.6 24.4 91.2 20.4M94.8 4V24M106.8 4V24M94.8 14H106.8" />
      </g>
      <g className="wm-stroke wm-pose">
        <path d="M17.3 10.6H30.3M23.8 10.6V24" />
      </g>
      <circle className="wm-head" cx="23.8" cy="4.9" r="2.75" />
      <rect className="wm-pill" x="112.8" y="0.6" width="59.4" height="26.8" rx="4" />
      <g className="wm-stroke wm-knock">
        <path d="M117.4 24V4L124.4 15L131.4 4V24" />
      </g>
      <g className="wm-stroke wm-pose">
        <path d="M135.2 24H137.2L142.9 4.5L149.4 24H151M154.6 4L167.6 24M167.6 4L154.6 24" />
      </g>
      <circle className="wm-head" cx="140.8" cy="19.4" r="2.9" />
      <circle className="wm-head" cx="161.1" cy="5.2" r="2.6" />
    </svg>
  )
}

/** Square app mark (favicon, About page): the star-stretch X figure. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" className={className} aria-hidden="true" focusable="false">
      <path d="M7.5 6L24.5 27M24.5 6L7.5 27" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="16" cy="8.6" r="2.9" fill="currentColor" />
    </svg>
  )
}

/** Minimal logo: the star-stretch mark on an accent tile, then plain type. */
export function MinimalLogo() {
  return (
    <span className="logo-min" aria-hidden="true">
      <span className="logo-min-tile">
        <LogoMark />
      </span>
      <span className="logo-min-type">
        stretch<b>max</b>
      </span>
    </span>
  )
}

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const [s] = useSettings()
  return (
    <span className={`logo logo-${size}`} role="img" aria-label="StretchMax">
      {s.logo === 'classic' ? <Wordmark /> : <MinimalLogo />}
    </span>
  )
}
