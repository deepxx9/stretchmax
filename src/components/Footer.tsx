import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Logo />
        <nav aria-label="Footer">
          <Link to="/about">About us</Link>
          <Link to="/explore">Body map</Link>
          <Link to="/library">Library</Link>
          <Link to="/exercises">Exercise library</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/massage-gun">Massage gun guide</Link>
          <Link to="/me">Profile</Link>
          <Link to="/settings">Settings</Link>
        </nav>
        <p className="fineprint">Stretch to mild tension, never pain. StretchMax is not medical advice — check with a professional if you’re injured.</p>
      </div>
    </footer>
  )
}
