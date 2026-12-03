import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, MousePointerClick, X } from 'lucide-react'
import { BodyMap, REGIONS_ON_SIDE, type MapSide } from '../components/BodyMap'
import { StretchCard } from '../components/StretchCard'
import { GROUP_LABEL, REGIONS, REGION_BY_ID, type RegionGroup, type RegionId } from '../data/regions'
import { stretchesForRegion } from '../data/stretches'
import { regionCounts } from '../lib/counts'

export default function Explore() {
  const { region } = useParams<{ region?: string }>()
  const navigate = useNavigate()
  const selected = region && region in REGION_BY_ID ? (region as RegionId) : null
  const [side, setSide] = useState<MapSide>(() =>
    selected && !REGIONS_ON_SIDE.front.includes(selected) ? 'back' : 'front',
  )
  const counts = useMemo(() => regionCounts(), [])
  const panelRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)

  // on narrow screens the results sit below the map — bring them into view
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (!selected || window.matchMedia('(min-width: 960px)').matches) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [selected])

  // flip the body automatically if the chosen region lives on the other side
  useEffect(() => {
    if (selected && !REGIONS_ON_SIDE[side].includes(selected)) setSide(side === 'front' ? 'back' : 'front')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  useEffect(() => {
    document.title = selected ? `${REGION_BY_ID[selected].name} stretches · StretchMax` : 'Body map · StretchMax'
  }, [selected])

  const select = (r: RegionId) => navigate(r === selected ? '/explore' : `/explore/${r}`, { replace: !!selected })
  const info = selected ? REGION_BY_ID[selected] : null
  const list = selected ? stretchesForRegion(selected) : null
  const holds = selected ? stretchesForRegion(selected, ['isometric']).primary : []
  const exerciseCount = selected ? stretchesForRegion(selected, ['exercise', 'drill']).primary.length : 0

  return (
    <div className="container">
      <header className="page-head">
        <p className="eyebrow">Body map</p>
        <h1>Find stretches by body part</h1>
        <p className="lede">Tap a muscle or a label. Flip to the back for glutes, hamstrings, calves and spine.</p>
      </header>

      <div className="explore">
        <div className="explore-map card">
          <div className="seg" role="group" aria-label="Body side">
            <button type="button" aria-pressed={side === 'front'} onClick={() => setSide('front')}>
              Front
            </button>
            <button type="button" aria-pressed={side === 'back'} onClick={() => setSide('back')}>
              Back
            </button>
          </div>
          <BodyMap side={side} selected={selected} onSelect={select} counts={counts} />
        </div>

        <div className="explore-panel" ref={panelRef}>
          {info && list ? (
            <section aria-live="polite" aria-labelledby="region-h">
              <div className={`region-hero card block-toned tone-${info.tone}`}>
                <div>
                  <p className="region-hero-muscles">{info.muscles}</p>
                  <h2 id="region-h">{info.name}</h2>
                  <p>{info.blurb}</p>
                </div>
                <Link to="/explore" className="btn btn-icon" aria-label="Clear selection" replace>
                  <X size={20} aria-hidden="true" strokeWidth={2.5} />
                </Link>
              </div>

              <h3 className="list-h">
                Targets {info.name.toLowerCase()} <span className="tag">{list.primary.length}</span>
              </h3>
              <div className="card-grid">
                {list.primary.map((s) => (
                  <StretchCard key={s.id} s={s} />
                ))}
              </div>

              {holds.length ? (
                <>
                  <h3 className="list-h">
                    Isometric holds <span className="tag">{holds.length}</span>
                  </h3>
                  <div className="card-grid">
                    {holds.map((s) => (
                      <StretchCard key={s.id} s={s} />
                    ))}
                  </div>
                </>
              ) : null}

              {list.secondary.length ? (
                <>
                  <h3 className="list-h">
                    Stretches that also reach it <span className="tag">{list.secondary.length}</span>
                  </h3>
                  <div className="card-grid">
                    {list.secondary.map((s) => (
                      <StretchCard key={s.id} s={s} />
                    ))}
                  </div>
                </>
              ) : null}

              <div className="explore-links">
                <Link to={`/library?regions=${info.id}`} className="btn">
                  Filter in library <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
                </Link>
                {exerciseCount ? (
                  <Link to={`/exercises?regions=${info.id}`} className="btn">
                    {exerciseCount} strength exercises <ArrowRight size={18} aria-hidden="true" strokeWidth={2.5} />
                  </Link>
                ) : null}
              </div>
            </section>
          ) : (
            <section className="explore-empty card" aria-labelledby="pick-h">
              <div className="explore-empty-icon block-toned tone-yellow" aria-hidden="true">
                <MousePointerClick size={28} strokeWidth={2.5} />
              </div>
              <h2 id="pick-h">Pick a zone</h2>
              <p className="lede">Or choose from the list:</p>
              {(['upper', 'core', 'lower'] as RegionGroup[]).map((g) => (
                <div key={g} className="region-group">
                  <h3>{GROUP_LABEL[g]}</h3>
                  <div className="chip-row">
                    {REGIONS.filter((r) => r.group === g).map((r) => (
                      <Link key={r.id} to={`/explore/${r.id}`} className={`chip tone-${r.tone}`}>
                        <span className="region-swatch" aria-hidden="true" />
                        {r.name}
                        <span className="count">{counts[r.id]}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
