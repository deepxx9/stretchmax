import { NavLink, Link } from 'react-router-dom'
import { BookOpen, CalendarCheck, Home, Moon, PersonStanding, Settings as Gear, Sun, UserRound, Zap } from 'lucide-react'
import { Logo } from './Logo'
import { useTheme } from '../lib/theme'
import { displayName, useAuth } from '../lib/auth'

export const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Body Map', icon: PersonStanding, end: false },
  { to: '/library', label: 'Library', icon: BookOpen, end: false },
  { to: '/courses', label: 'Courses', icon: CalendarCheck, end: false },
  { to: '/me', label: 'Profile', icon: UserRound, end: false },
]

export function Header() {
  const { isDark, toggle } = useTheme()
  const auth = useAuth()
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo-link" aria-label="StretchMax home">
          <Logo />
        </Link>
        <nav className="top-nav" aria-label="Main">
          {NAV.slice(1).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="top-nav-link">
              <n.icon size={18} aria-hidden="true" strokeWidth={2.5} />
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/massage-gun" className="top-nav-link top-nav-wide">
            <Zap size={18} aria-hidden="true" strokeWidth={2.5} />
            Massage gun
          </NavLink>
        </nav>
        {auth.status === 'signed-in' ? (
          <Link to="/me" className="header-avatar" aria-label={`Signed in as ${displayName(auth)}`} title={displayName(auth)}>
            {displayName(auth)[0].toUpperCase()}
          </Link>
        ) : auth.status === 'signed-out' ? (
          <Link to="/me#account" className="btn btn-primary header-signin">
            Sign in
          </Link>
        ) : null}
        <button
          type="button"
          className="btn btn-icon theme-toggle"
          onClick={toggle}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun size={20} aria-hidden="true" strokeWidth={2.5} /> : <Moon size={20} aria-hidden="true" strokeWidth={2.5} />}
        </button>
        <NavLink to="/settings" className="btn btn-icon settings-link" aria-label="Settings" title="Settings">
          <Gear size={20} aria-hidden="true" strokeWidth={2.5} />
        </NavLink>
      </div>
    </header>
  )
}

export function TabBar() {
  return (
    <nav className="tab-bar" aria-label="Main mobile">
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} className="tab-link">
          <span className="tab-icon">
            <n.icon size={22} aria-hidden="true" strokeWidth={2.5} />
          </span>
          <span className="tab-label">{n.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
