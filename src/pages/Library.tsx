import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { StretchCard } from '../components/StretchCard'
import { REGIONS, REGION_BY_ID, type RegionId } from '../data/regions'
import {
  EQUIPMENT_LABEL,
  LEVEL_LABEL,
  POSITION_LABEL,
  STRETCHES,
  type Equipment,
  type Kind,
  type Level,
  type Position,
} from '../data/stretches'

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export default function Library() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const regions = list(params.get('regions')).filter((r) => r in REGION_BY_ID) as RegionId[]
  const levels = list(params.get('level')).map(Number) as Level[]
  const positions = list(params.get('position')) as Position[]
  const equipment = list(params.get('gear')) as Equipment[]
  const kind = (['stretch', 'exercise'].includes(params.get('type') ?? '') ? params.get('type') : 'all') as Kind | 'all'
  const [limit, setLimit] = useState(48)

  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    document.title = 'Library · StretchMax'
  }, [])

  const update = (key: string, value: string[] | string) => {
    const next = new URLSearchParams(params)
    const v = Array.isArray(value) ? value.join(',') : value
    if (v) next.set(key, v)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const toggle = <T extends string | number>(key: string, arr: T[], v: T) =>
    update(key, (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]).map(String))

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return STRETCHES.filter((s) => {
      if (kind !== 'all' && s.kind !== kind) return false
      if (needle) {
        const hay = [s.name, ...s.muscles, ...s.secondaryMuscles, ...s.steps, ...s.regions.map((r) => REGION_BY_ID[r].name), ...s.regions.map((r) => REGION_BY_ID[r].muscles)]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      if (regions.length && !regions.some((r) => s.regions.includes(r) || s.secondary.includes(r))) return false
      if (levels.length && !levels.includes(s.level)) return false
      if (positions.length && !positions.includes(s.position)) return false
      if (equipment.length && !equipment.includes(s.equipment)) return false
      return true
    }).sort((a, b) => {
      // primary-region matches first when filtering by region
      if (!regions.length) return 0
      const pa = regions.some((r) => a.regions.includes(r)) ? 0 : 1
      const pb = regions.some((r) => b.regions.includes(r)) ? 0 : 1
      return pa - pb
    })
  }, [q, regions, levels, positions, equipment, kind])

  // reset paging when the query changes
  const sig = [q, kind, ...regions, ...levels, ...positions, ...equipment].join('|')
  const [lastSig, setLastSig] = useState(sig)
  if (sig !== lastSig) {
    setLastSig(sig)
    setLimit(48)
  }
  const counts = useMemo(
    () => ({ all: STRETCHES.length, stretch: STRETCHES.filter((s) => s.kind === 'stretch').length, exercise: STRETCHES.filter((s) => s.kind === 'exercise').length }),
    [],
  )

  const filterCount = regions.length + levels.length + positions.length + equipment.length
  const activeCount = filterCount + (q ? 1 : 0)

  return (
    <div className="container">
      <header className="page-head">
        <p className="eyebrow">Library</p>
        <h1>Every stretch &amp; exercise</h1>
        <p className="lede">Real-person demos for every move. Search by name, muscle or body part, then narrow it down by difficulty, position and gear.</p>
      </header>

      <div className={`filters card ${filtersOpen ? 'is-open' : ''}`}>
        <div className="seg kind-seg" role="group" aria-label="Show">
          {(['all', 'stretch', 'exercise'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => update('type', k === 'all' ? '' : k)}>
              {k === 'all' ? 'All' : k === 'stretch' ? 'Stretches' : 'Exercises'} <span className="count">{counts[k]}</span>
            </button>
          ))}
        </div>

        <label className="search" htmlFor="lib-search">
          <span className="sr-only">Search stretches</span>
          <Search size={20} aria-hidden="true" strokeWidth={2.5} />
          <input
            id="lib-search"
            type="search"
            placeholder="Try “hamstring”, “wall” or “lunge”"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            autoComplete="off"
          />
        </label>

        <button
          type="button"
          className="btn filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
          onClick={() => setFiltersOpen((o) => !o)}
        >
          <SlidersHorizontal size={18} aria-hidden="true" strokeWidth={2.5} />
          {filtersOpen ? 'Hide filters' : 'Filters'}
          {filterCount ? <span className="filters-count">{filterCount}</span> : null}
        </button>

        <div id="filter-panel" className="filter-panel">
        <fieldset className="filter-row">
          <legend>Body part</legend>
          <div className="chip-row">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`chip tone-${r.tone}`}
                aria-pressed={regions.includes(r.id)}
                style={{ '--chip-on': `var(--${r.tone})` } as React.CSSProperties}
                onClick={() => toggle('regions', regions, r.id)}
              >
                <span className="region-swatch" aria-hidden="true" />
                {r.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="filter-split">
          <fieldset className="filter-row">
            <legend>Difficulty</legend>
            <div className="chip-row">
              {([1, 2, 3] as Level[]).map((l) => (
                <button key={l} type="button" className="chip" aria-pressed={levels.includes(l)} onClick={() => toggle('level', levels, l)}>
                  {LEVEL_LABEL[l]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="filter-row">
            <legend>Position</legend>
            <div className="chip-row">
              {(Object.keys(POSITION_LABEL) as Position[]).map((p) => (
                <button key={p} type="button" className="chip" aria-pressed={positions.includes(p)} onClick={() => toggle('position', positions, p)}>
                  {POSITION_LABEL[p]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="filter-row">
            <legend>Gear</legend>
            <div className="chip-row">
              {(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={equipment.includes(g)} onClick={() => toggle('gear', equipment, g)}>
                  {EQUIPMENT_LABEL[g]}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        </div>
      </div>

      <div className="results-bar">
        <p role="status" aria-live="polite">
          <SlidersHorizontal size={16} aria-hidden="true" strokeWidth={2.5} />
          <strong>{results.length}</strong> {kind === 'exercise' ? (results.length === 1 ? 'exercise' : 'exercises') : kind === 'stretch' ? (results.length === 1 ? 'stretch' : 'stretches') : results.length === 1 ? 'move' : 'moves'}
        </p>
        {activeCount ? (
          <button type="button" className="btn" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
            <X size={18} aria-hidden="true" strokeWidth={2.5} /> Clear filters
          </button>
        ) : null}
      </div>

      {results.length ? (
        <div className="card-grid">
          {results.slice(0, limit).map((s) => (
            <StretchCard key={s.id} s={s} />
          ))}
        </div>
      ) : null}
      {results.length > limit ? (
        <div className="show-more">
          <button type="button" className="btn btn-lg" onClick={() => setLimit((l) => l + 48)}>
            Show more ({results.length - limit} left)
          </button>
        </div>
      ) : null}
      {results.length ? null : (
        <div className="empty card">
          <h2>Nothing matches</h2>
          <p className="lede">Loosen a filter — or try a broader word like “back” or “leg”.</p>
          <button type="button" className="btn btn-primary" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
            Reset everything
          </button>
        </div>
      )}
    </div>
  )
}
