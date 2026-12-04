import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { STRETCH_BY_ID, photos } from '../data/stretches'

export default function NotFound() {
  const s = STRETCH_BY_ID['childs-pose']
  useEffect(() => {
    document.title = 'Page not found · StretchMax'
  }, [])
  return (
    <div className="container notfound">
      {s ? (
        <div className="notfound-photo card">
          <img src={photos(s)[1]} alt="A person resting in child's pose" width={720} height={480} />
        </div>
      ) : null}
      <p className="eyebrow">404</p>
      <h1>This page is taking a rest.</h1>
      <p className="lede">We couldn’t find what you were looking for.</p>
      <Link to="/" className="btn btn-primary btn-lg">
        Back to home
      </Link>
    </div>
  )
}
