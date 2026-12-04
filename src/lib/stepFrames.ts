/**
 * Maps each written instruction step to one of a move's two photos
 * (0 = start position, 1 = end / stretch position) so the demo can walk
 * through the steps one by one with a sensible picture for each.
 *
 * Pure + dependency-free so it can be sanity-checked from Node.
 */

export type StepRole = 'setup' | 'start' | 'move' | 'hold' | 'return' | 'repeat' | 'switch'
export type StepCue = 'repeat' | 'switch'

export interface StepFrame {
  /** 0 = start photo, 1 = end/stretch photo */
  photo: 0 | 1
  role: StepRole
  /** Short human label, e.g. "Start position", "Stretch", "Hold". */
  label: string
  /** Extra overlay cue (repeat arrows / switch sides). */
  cue?: StepCue
  /** Mirror the photo (used for "switch sides" so it reads as the other side). */
  flip?: boolean
  /** Ping-pong between both photos while this step is shown (repeat steps). */
  loop?: boolean
}

const START_RE = /\b(starting position|start(ing)? point|this (will be|is) your start|your start|to start|start (the|with|in|by|from)|begin(ning)? (position|with|in|by))\b/i
const RETURN_RE =
  /\b(return(ing)?|back to (the )?(start|starting|original|beginning|neutral|center|centre)|reverse the (motion|movement)|go back|come back|bring (it|them|yourself|your \w+) back|release the stretch|slowly (lower|bring) (back|yourself back|down))\b/i
/** After the move has happened, any mention of getting back to the start is a return. */
const BACK_TO_START_RE = /\b(start(ing)? position|where you (started|began)|to the start\b|original position)/i
const LOWER_LEAD_RE = /^(then |now |slowly |and |finally )?(lower|return)\b/i
/** "...press back up to the starting position" is a return, never the setup marker. */
const TO_START_RE = /\b(back|return\w*|press\w*|push\w*|lower\w*|up|down)\b[^.]{0,40}\bto (the|your) start/i
const REPEAT_RE = /\b(repeat|repetitions|reps\b|continue (alternating|for|until|in this|the)|alternate|alternating|recommended amount|desired amount|prescribed|for (the )?(desired|recommended) )/i
const SWITCH_RE = /\b(switch(ing)? (sides|legs|arms|hands|feet)|swap sides|other side|opposite side|then switch|change sides|repeat (on|with) the (other|opposite))\b/i
const HOLD_RE = /\b(hold|pause|squeeze|stay (here|there)|feel (the|a) stretch|for \d+[-–\s]?(\d+\s)?(seconds|secs|breaths)|breathe)\b/i

/** A step that is mostly a "do it again" instruction (short and starts with / is about repetition). */
function isMostlyRepeat(t: string) {
  const lead = /^(repeat|continue|alternate|keep (going|alternating)|perform|do|complete)\b/i.test(t)
  return REPEAT_RE.test(t) && (lead || t.length < 130)
}
function isMostlySwitch(t: string) {
  return SWITCH_RE.test(t) && t.length < 110 && /^(switch|swap|change|repeat|then|now|after|do the same|perform)/i.test(t)
}

export function stepFrames(steps: readonly string[], kind: 'stretch' | 'isometric' | 'exercise' | 'drill' = 'stretch'): StepFrame[] {
  const n = steps.length
  if (!n) return []
  const moveLabel = kind === 'stretch' ? 'Stretch' : kind === 'isometric' ? 'Hold' : 'Move'

  // Setup lasts up to and including the first step that names the start position
  // (and is not itself a "return to the starting position" step).
  let startIdx = steps.findIndex((t) => START_RE.test(t) && !RETURN_RE.test(t) && !LOWER_LEAD_RE.test(t) && !TO_START_RE.test(t))
  if (startIdx === n - 1 && n > 1) startIdx = n - 2 // the last step can't be pure setup: something has to move
  if (startIdx < 0) startIdx = n >= 4 ? 1 : 0
  if (n === 1) startIdx = -1

  const out: StepFrame[] = []
  let moved = false
  for (let i = 0; i < n; i++) {
    const t = steps[i].trim()
    if (i <= startIdx) {
      const last = i === startIdx
      out.push({ photo: 0, role: last ? 'start' : 'setup', label: last ? 'Start position' : 'Set up' })
      continue
    }
    const switchCue = SWITCH_RE.test(t)
    if (moved && isMostlySwitch(t)) {
      out.push({ photo: 0, role: 'switch', label: 'Switch sides', cue: 'switch', flip: true })
      continue
    }
    if (moved && isMostlyRepeat(t)) {
      out.push({ photo: 1, role: 'repeat', label: 'Repeat', cue: 'repeat', loop: true })
      continue
    }
    const isReturn = moved && (LOWER_LEAD_RE.test(t) || RETURN_RE.test(t) || BACK_TO_START_RE.test(t))
    if (isReturn) {
      out.push({
        photo: 0,
        role: 'return',
        label: 'Return',
        cue: switchCue ? 'switch' : REPEAT_RE.test(t) ? 'repeat' : undefined,
      })
      continue
    }
    const prev = out[out.length - 1]
    const holding = moved && prev && (prev.role === 'move' || prev.role === 'hold') && HOLD_RE.test(t)
    out.push({
      photo: 1,
      role: holding ? 'hold' : 'move',
      label: holding ? 'Hold' : moveLabel,
      cue: switchCue ? 'switch' : undefined,
    })
    moved = true
  }
  return out
}

/** How long autoplay lingers on a step: long enough to read it. */
export function dwellMs(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  // ~3.3 words/second reading pace + a beat to look at the picture
  return Math.round(Math.min(12000, Math.max(3200, 1600 + words * 300)))
}
