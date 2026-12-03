export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo-${size}`} aria-label="StretchMax">
      <span className="logo-block" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="100%" height="100%">
          {/* a tiny blocky figure in a side-reach */}
          <rect x="13" y="2.5" width="5" height="5" rx="1" />
          <rect x="9.5" y="7" width="5" height="8" rx="1" transform="rotate(20 12 11)" />
          <rect x="15" y="5" width="2.6" height="9" rx="1" transform="rotate(-40 16 9)" />
          <rect x="7" y="14" width="3" height="8" rx="1" transform="rotate(12 8 18)" />
          <rect x="11" y="14" width="3" height="8" rx="1" transform="rotate(-14 12 18)" />
        </svg>
      </span>
      <span className="logo-word" aria-hidden="true">
        STRETCH<span className="logo-max">MAX</span>
      </span>
    </span>
  )
}
