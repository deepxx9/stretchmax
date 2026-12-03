import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Flame, Layers, Lock, Shapes, Trash2, Zap } from 'lucide-react'
import { activityStore, useActivity } from '../lib/activity'
import { computeStats, RANKS } from '../lib/score'
import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import { STRETCH_BY_ID, stretchesForRegion } from '../data/stretches'
import { BodyMap } from '../components/BodyMap'
import { StretchCard } from '../components/StretchCard'

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function fmtTime(sec: number) {
  if (sec <= 0) return '—'
  if (sec < 60) return `${Math.round(sec)}s`
  return `${Math.round(sec / 60)}m`
}

export default function Profile() {
  const log = useActivity()
  const stats = useMemo(() => computeStats(log), [log])
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    document.title = 'My profile · StretchMax'
  }, [])

  const maxRegion = Math.max(1, ...Object.values(stats.regionSeconds))
  const heat = Object.fromEntries(
    REGIONS.map((r) => [r.id, stats.regionSeconds[r.id] / maxRegion]),
  ) as Record<RegionId, number>
  const neglected = REGIONS.filter((r) => stats.regionSeconds[r.id] === 0)
  const suggestion = neglected.length
    ? stretchesForRegion(neglected[0].id).primary.find((s) => s.level === 1) ?? stretchesForRegion(neglected[0].id).primary[0]
    : null
  const rankProgress = stats.rank.next ? (stats.score - stats.rank.min) / (stats.rank.next - stats.rank.min) : 1
  const recent = [...log].reverse().slice(0, 8)

  return (
    <div className="container">
      <header className="page-head">
        <p className="eyebrow">Profile</p>
        <h1>Your stretch stats</h1>
      </header>

      <div className="profile-top">
        <section className="card profile-id" aria-labelledby="rank-h">
          <div className="avatar block-toned tone-orange" aria-hidden="true">
            G
          </div>
          <div className="profile-id-text">
            <p className="profile-name">Guest stretcher</p>
            <h2 id="rank-h" className="rank-name">
              {stats.rank.name}
            </h2>
            <div
              className="rank-bar"
              role="progressbar"
              aria-label="Progress to next rank"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(rankProgress * 100)}
            >
              <i style={{ width: `${Math.max(4, rankProgress * 100)}%` }} />
            </div>
            <p className="rank-next">
              {stats.rank.next ? `${stats.rank.next - stats.score} pts to ${RANKS.find((r) => r.min === stats.rank.next)?.name}` : 'Max rank reached. Legend.'}
            </p>
          </div>
          <div className="score-block">
            <span className="score-label">Stretch Score</span>
            <span className="score-num">{stats.score}</span>
            <span className="score-of">/ 1000</span>
          </div>
        </section>

        <section className="card account-cta block-toned tone-lilac" aria-labelledby="acct-h">
          <Lock size={26} aria-hidden="true" strokeWidth={2.5} />
          <h2 id="acct-h">Accounts are coming</h2>
          <p>Your progress is saved on this device for now. Soon: sync, custom plans and a friends leaderboard.</p>
        </section>
      </div>

      <dl className="stat-grid">
        <div className="stat card">
          <dt>
            <Zap size={18} aria-hidden="true" strokeWidth={2.5} /> Holds logged
          </dt>
          <dd>{stats.sessions}</dd>
        </div>
        <div className="stat card">
          <dt>
            <Clock size={18} aria-hidden="true" strokeWidth={2.5} /> Minutes
          </dt>
          <dd>{stats.minutes}</dd>
        </div>
        <div className="stat card">
          <dt>
            <Flame size={18} aria-hidden="true" strokeWidth={2.5} /> Day streak
          </dt>
          <dd>{stats.streak}</dd>
        </div>
        <div className="stat card">
          <dt>
            <Shapes size={18} aria-hidden="true" strokeWidth={2.5} /> Unique stretches
          </dt>
          <dd>{stats.uniqueStretches}</dd>
        </div>
      </dl>

      <section className="card diversity" aria-labelledby="div-h">
        <div className="diversity-head">
          <div>
            <p className="eyebrow">
              <Layers size={14} aria-hidden="true" /> Last 30 days
            </p>
            <h2 id="div-h">Stretch diversity</h2>
            <p className="lede">How evenly you cover all {REGIONS.length} body zones. Hot blocks = most stretched.</p>
          </div>
          <div className="diversity-meter" aria-label={`Diversity ${stats.diversity} out of 100`}>
            <span className="diversity-num">{stats.diversity}</span>
            <span className="diversity-of">/100</span>
          </div>
        </div>
        <div className="diversity-body">
          <div className="howto-maps">
            <figure>
              <BodyMap side="front" heat={heat} labels={false} title="Front coverage heat map" />
              <figcaption>Front</figcaption>
            </figure>
            <figure>
              <BodyMap side="back" heat={heat} labels={false} title="Back coverage heat map" />
              <figcaption>Back</figcaption>
            </figure>
          </div>
          <ul className="coverage-list" aria-label="Coverage by region">
            {REGIONS.map((r) => (
              <li key={r.id}>
                <span className="coverage-name">{r.name}</span>
                <span className="coverage-bar" aria-hidden="true">
                  <i className={`block-toned tone-${r.tone}`} style={{ width: `${heat[r.id] * 100}%` }} />
                </span>
                <span className="coverage-val">{fmtTime(stats.regionSeconds[r.id])}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {suggestion ? (
        <section className="section" aria-labelledby="next-h">
          <div className="section-head">
            <div>
              <p className="eyebrow">Boost your diversity</p>
              <h2 id="next-h">You haven’t hit your {REGION_BY_ID[neglected[0].id].name.toLowerCase()} yet</h2>
            </div>
          </div>
          <div className="card-grid">
            <StretchCard s={suggestion} />
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="recent-h">
        <div className="section-head">
          <h2 id="recent-h">Recent holds</h2>
          {log.length ? (
            confirming ? (
              <div className="confirm-row">
                <span>Delete all local progress?</span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    activityStore.clear()
                    setConfirming(false)
                  }}
                >
                  <Trash2 size={18} aria-hidden="true" strokeWidth={2.5} /> Yes, delete
                </button>
                <button type="button" className="btn" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button type="button" className="btn" onClick={() => setConfirming(true)}>
                <Trash2 size={18} aria-hidden="true" strokeWidth={2.5} /> Reset progress
              </button>
            )
          ) : null}
        </div>
        {recent.length ? (
          <ul className="recent card">
            {recent.map((e) => {
              const s = STRETCH_BY_ID[e.stretchId]
              if (!s) return null
              return (
                <li key={e.id}>
                  <span className={`recent-swatch block-toned tone-${REGION_BY_ID[s.regions[0]].tone}`} aria-hidden="true" />
                  <Link to={`/stretch/${s.id}`}>{s.name}</Link>
                  <span className="recent-meta">
                    {e.seconds}s · {timeAgo(e.at)}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="empty card">
            <h3>No holds yet</h3>
            <p className="lede">Open any stretch, hit “Start hold” and finish the timer — it’ll show up here and boost your score.</p>
            <Link to="/explore" className="btn btn-primary">
              Find my first stretch <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
