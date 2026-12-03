/**
 * StretchMax pose engine — a tiny 2D forward-kinematics rig for the blocky
 * demo mannequin.
 *
 * Angle convention (degrees, absolute, NOT relative to the parent bone):
 *   direction(θ) = (sin θ, cos θ) in SVG space (y grows downward)
 *   0   → points straight down
 *   90  → points "forward" (+x, the way the figure faces)
 *   180 → points straight up
 *   -90 → points backward (-x)
 *
 * Side view: N = near limb (drawn in front), F = far limb (drawn behind).
 * Front view: N = limb on the viewer's left, F = viewer's right.
 */

export type View = 'side' | 'front'

export interface Pose {
  /** [lower torso (pelvis → mid-spine), upper torso (mid-spine → neck)] */
  torso: [number, number]
  head: number
  armN: [number, number]
  armF: [number, number]
  legN: [number, number]
  legF: [number, number]
  /** Optional absolute foot angles; default is perpendicular to the shin, pointing forward. */
  footN?: number
  footF?: number
  /** Optional absolute hand (wrist) angles; default continues the forearm. */
  handN?: number
  handF?: number
}

export type SegmentId =
  | 'torsoLower'
  | 'torsoUpper'
  | 'head'
  | 'neck'
  | 'upperArmN'
  | 'foreArmN'
  | 'upperArmF'
  | 'foreArmF'
  | 'thighN'
  | 'shinN'
  | 'thighF'
  | 'shinF'
  | 'footN'
  | 'footF'
  | 'handN'
  | 'handF'

export interface Segment {
  id: SegmentId
  x1: number
  y1: number
  x2: number
  y2: number
  angle: number
  length: number
  width: number
  layer: 0 | 1 | 2
}

export const BONES = {
  torsoLower: 22,
  torsoUpper: 25,
  neck: 10,
  head: 21,
  upperArm: 27,
  foreArm: 24,
  thigh: 40,
  shin: 39,
  foot: 13,
  hand: 7,
}

const WIDTH = {
  torsoSide: 22,
  torsoFront: 30,
  limbUpper: 11,
  limbLower: 10,
  thigh: 14,
  shin: 12,
  foot: 8,
  head: 22,
}

const rad = (d: number) => (d * Math.PI) / 180
const dir = (a: number) => [Math.sin(rad(a)), Math.cos(rad(a))] as const

function seg(
  id: SegmentId,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  layer: 0 | 1 | 2,
): Segment {
  const [dx, dy] = dir(angle)
  return { id, x1: x, y1: y, x2: x + dx * length, y2: y + dy * length, angle, length, width, layer }
}

/** Build every segment of the rig for a pose, with the pelvis at the origin. */
export function buildRig(p: Pose, view: View): Segment[] {
  const front = view === 'front'
  const out: Segment[] = []
  const farLayer: 0 | 2 = front ? 2 : 0

  // Spine
  const lower = seg('torsoLower', 0, 0, p.torso[0], BONES.torsoLower, front ? WIDTH.torsoFront - 4 : WIDTH.torsoSide, 1)
  const upper = seg('torsoUpper', lower.x2, lower.y2, p.torso[1], BONES.torsoUpper, front ? WIDTH.torsoFront : WIDTH.torsoSide, 1)
  out.push(lower, upper)

  // Neck + head follow the head angle
  const neck = seg('neck', upper.x2, upper.y2, p.head, BONES.neck, 12, 1)
  out.push(neck)
  out.push(seg('head', neck.x2, neck.y2, p.head, BONES.head, WIDTH.head, 1))

  // Shoulder & hip anchor offsets (front view spreads them sideways, perpendicular to the spine)
  const shoulderSpread = front ? 19 : 0
  const hipSpread = front ? 9 : 0
  const [ux, uy] = dir(p.torso[1])
  const [lx, ly] = dir(p.torso[0])
  // perpendicular to the bone, rotated so it points to the viewer's left when upright
  const sN = { x: upper.x2 + uy * shoulderSpread - ux * 3, y: upper.y2 - ux * shoulderSpread - uy * 3 }
  const sF = { x: upper.x2 - uy * shoulderSpread - ux * 3, y: upper.y2 + ux * shoulderSpread - uy * 3 }
  const hN = { x: ly * hipSpread, y: -lx * hipSpread }
  const hF = { x: -ly * hipSpread, y: lx * hipSpread }

  const limb = (
    side: 'N' | 'F',
    anchor: { x: number; y: number },
    a: [number, number],
    kind: 'arm' | 'leg',
    footAngle?: number,
    handAngle?: number,
  ) => {
    const layer: 0 | 1 | 2 = side === 'N' ? 2 : farLayer
    if (kind === 'arm') {
      const u = seg(`upperArm${side}`, anchor.x, anchor.y, a[0], BONES.upperArm, WIDTH.limbUpper, layer)
      const f = seg(`foreArm${side}`, u.x2, u.y2, a[1], BONES.foreArm, WIDTH.limbLower, layer)
      const h = seg(`hand${side}`, f.x2, f.y2, handAngle ?? a[1], BONES.hand, WIDTH.limbLower + 1, layer)
      out.push(u, f, h)
    } else {
      const t = seg(`thigh${side}`, anchor.x, anchor.y, a[0], BONES.thigh, WIDTH.thigh, layer)
      const s = seg(`shin${side}`, t.x2, t.y2, a[1], BONES.shin, WIDTH.shin, layer)
      const fa = footAngle ?? (front ? a[1] : a[1] + 90)
      const fl = front ? 6 : BONES.foot
      const f = seg(`foot${side}`, s.x2, s.y2, fa, fl, front ? WIDTH.foot + 4 : WIDTH.foot, layer)
      out.push(t, s, f)
    }
  }

  limb('F', hF, p.legF, 'leg', p.footF)
  limb('N', hN, p.legN, 'leg', p.footN)
  limb('F', sF, p.armF, 'arm', undefined, p.handF)
  limb('N', sN, p.armN, 'arm', undefined, p.handN)
  return out
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const l = (x: number, y: number) => x + (y - x) * t
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [l(x[0], y[0]), l(x[1], y[1])]
  const footA = (p: Pose, k: 'footN' | 'footF', leg: [number, number]) => p[k] ?? leg[1] + 90
  return {
    torso: l2(a.torso, b.torso),
    head: l(a.head, b.head),
    armN: l2(a.armN, b.armN),
    armF: l2(a.armF, b.armF),
    legN: l2(a.legN, b.legN),
    legF: l2(a.legF, b.legF),
    footN: a.footN !== undefined || b.footN !== undefined ? l(footA(a, 'footN', a.legN), footA(b, 'footN', b.legN)) : undefined,
    footF: a.footF !== undefined || b.footF !== undefined ? l(footA(a, 'footF', a.legF), footA(b, 'footF', b.legF)) : undefined,
    handN: a.handN !== undefined || b.handN !== undefined ? l(a.handN ?? a.armN[1], b.handN ?? b.armN[1]) : undefined,
    handF: a.handF !== undefined || b.handF !== undefined ? l(a.handF ?? a.armF[1], b.handF ?? b.armF[1]) : undefined,
  }
}

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export function rigBounds(segs: Segment[]): Bounds {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity
  for (const s of segs) {
    const pad = s.width / 2
    for (const [x, y] of [
      [s.x1, s.y1],
      [s.x2, s.y2],
    ]) {
      minX = Math.min(minX, x - pad)
      maxX = Math.max(maxX, x + pad)
      minY = Math.min(minY, y - pad)
      maxY = Math.max(maxY, y + pad)
    }
  }
  return { minX, maxX, minY, maxY }
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Common reference poses to compose from. */
export const STAND: Pose = {
  torso: [180, 180],
  head: 180,
  armN: [4, 8],
  armF: [-4, 4],
  legN: [0, 0],
  legF: [0, 0],
}

export const STAND_FRONT: Pose = {
  torso: [180, 180],
  head: 180,
  armN: [-8, -4],
  armF: [8, 4],
  legN: [-3, -2],
  legF: [3, 2],
}
