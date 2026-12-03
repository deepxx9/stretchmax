import { LEVEL_LABEL, type Level } from '../data/stretches'

export function LevelPips({ level, showLabel = true }: { level: Level; showLabel?: boolean }) {
  return (
    <span className="tag" title={`Difficulty: ${LEVEL_LABEL[level]}`}>
      <span className="level-pips" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <i key={i} className={i <= level ? 'on' : ''} />
        ))}
      </span>
      {showLabel ? LEVEL_LABEL[level] : <span className="sr-only">{LEVEL_LABEL[level]}</span>}
    </span>
  )
}
