/** Square app mark (favicon, About page): the star-stretch X figure. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" className={className} aria-hidden="true" focusable="false">
      <path d="M8 13L24 29M24 13L8 29" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="16" cy="5.4" r="3.2" fill="currentColor" />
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
  return (
    <span className={`logo logo-${size}`} role="img" aria-label="StretchMax">
      <MinimalLogo />
    </span>
  )
}
