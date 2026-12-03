import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { HoldTimer } from '../components/HoldTimer'
import { REGION_BY_ID } from '../data/regions'
import { useAuth } from '../lib/auth'
import { CUSTOM_PREFIX, useCustomMoves } from '../lib/customMoves'

export default function CustomStretch() {
  const { id } = useParams<{ id: string }>()
  const moves = useCustomMoves()
  const auth = useAuth()
  const m = moves.find((x) => x.id === id)

  useEffect(() => {
    if (m) document.title = `${m.name} · StretchMax`
  }, [m])

  return (
    <div className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/me">Profile</Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page">{m?.name ?? 'My stretch'}</li>
        </ol>
      </nav>
      {m ? (
        <div className="custom-detail">
          <div>
            <p className="eyebrow">My stretch{m.region ? ` · ${REGION_BY_ID[m.region].name}` : ''}</p>
            <h1 className="detail-title">{m.name}</h1>
            <p className="detail-summary">Your own stretch. Time it here and it counts toward your Stretch Score.</p>
          </div>
          <HoldTimer key={m.id} stretch={{ id: CUSTOM_PREFIX + m.id, name: m.name, hold: m.hold, perSide: false }} />
        </div>
      ) : (
        <div className="empty card">
          <h2>{auth.status === 'loading' ? 'Loading…' : 'Stretch not found'}</h2>
          <p className="lede">Custom stretches live in your account. Sign in on this device to see them.</p>
          <Link to="/me" className="btn btn-primary">
            Go to profile
          </Link>
        </div>
      )}
    </div>
  )
}
