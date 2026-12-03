import { STRETCHES } from '../data/stretches'
import { StretchFigure } from '../figure/StretchFigure'

/** Dev-only contact sheet of every stretch's start + hold poses (route: /lab). */
export default function Lab() {
  return (
    <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16, padding: 16 }}>
      {STRETCHES.filter((s) => { const q = new URLSearchParams(location.search).get('only'); return !q || q.split(',').includes(s.id) }).map((s) => (
        <div key={s.id} className="card" style={{ padding: 8 }}>
          <strong style={{ fontSize: 13 }}>{s.name}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--stage)' }}>
            <StretchFigure pose={s.poses[0]} view={s.view} highlight={s.highlight} mat={s.mat} />
            <StretchFigure pose={s.poses[1]} view={s.view} highlight={s.highlight} mat={s.mat} />
          </div>
        </div>
      ))}
    </div>
  )
}
