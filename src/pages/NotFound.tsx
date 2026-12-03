import { Link } from 'react-router-dom'
import { StretchFigure } from '../figure/StretchFigure'
import { STRETCH_BY_ID } from '../data/stretches'

export default function NotFound() {
  const s = STRETCH_BY_ID['childs-pose']
  return (
    <div className="container notfound">
      <div className="notfound-figure card">
        <StretchFigure pose={s.poses[1]} view={s.view} mat highlight={[]} title="A figure resting in child's pose" />
      </div>
      <p className="eyebrow">404</p>
      <h1>This page is taking a rest.</h1>
      <p className="lede">We couldn’t find what you were looking for.</p>
      <Link to="/" className="btn btn-primary btn-lg">
        Back to home
      </Link>
    </div>
  )
}
