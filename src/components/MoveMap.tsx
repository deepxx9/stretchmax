import type { Stretch } from '../data/stretches'
import { BodyMap, REGIONS_ON_SIDE } from './BodyMap'

/** Visual for moves without photos: the anatomy map with target muscles lit. */
export function MoveMap({ s, className = '' }: { s: Stretch; className?: string }) {
  const side = REGIONS_ON_SIDE.front.includes(s.regions[0]) ? 'front' : 'back'
  return (
    <div className={`move-map ${className}`}>
      <BodyMap side={side} primary={s.regions} secondary={s.secondary} labels={false} title={`${s.name} targets`} />
    </div>
  )
}
