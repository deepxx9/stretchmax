/**
 * The StretchMax mark: a person standing tall and reaching both arms overhead
 * into a side stretch. Drawn in --on-primary so it follows every colour theme.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4">
        <path d="M11 29 L14.5 19.5 L18 29" />
        <path d="M14.5 19.5 C13.5 15 13.8 11.5 16.5 9.2" />
        <path d="M16.5 9.2 C15 4 21 1.8 26.5 5.5" />
      </g>
      <circle cx="20.9" cy="10.4" r="2.5" fill="currentColor" />
    </svg>
  )
}

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo-${size}`} aria-label="StretchMax">
      <span className="logo-block" aria-hidden="true">
        <LogoMark />
      </span>
      <span className="logo-word" aria-hidden="true">
        STRETCH<span className="logo-max">MAX</span>
      </span>
    </span>
  )
}
