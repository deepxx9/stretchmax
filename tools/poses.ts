/**
 * Step-by-step poses for the photo-less drills in src/data/drills.ts.
 * One Frame per step, in the same order as that drill's `steps`.
 * See mannequin.ts for the angle conventions.
 */
import type { Frame, Pose, Seg } from './mannequin'

const m = (...ps: Pose[]): Pose => Object.assign({}, ...ps)

// ── base poses ──────────────────────────────────────────────────────────────
const armsDown: Pose = { shoulderL: [0, 0, 6], shoulderR: [0, 0, -6], elbowL: [-8, 0, 0], elbowR: [-8, 0, 0] }
const STAND: Pose = m(armsDown, { kneeL: [2, 0, 0], kneeR: [2, 0, 0] })
const LOCKED: Pose = m(armsDown, { hipL: [6, 0, 0], hipR: [6, 0, 0], kneeL: [-9, 0, 0], kneeR: [-9, 0, 0], ankleL: [-3, 0, 0], ankleR: [-3, 0, 0], spine: [-6, 0, 0], neck: [4, 0, 0] })
const SOFT: Pose = m(armsDown, { hipL: [-4, 0, 0], hipR: [-4, 0, 0], kneeL: [6, 0, 0], kneeR: [6, 0, 0], ankleL: [2, 0, 0], ankleR: [2, 0, 0], spine: [3, 0, 0] })
const handsOnHips: Pose = { shoulderL: [10, 0, 38], shoulderR: [10, 0, -38], elbowL: [-95, -40, 0], elbowR: [-95, 40, 0] }
const handsToWall: Pose = { shoulderL: [-70, 0, 10], shoulderR: [-70, 0, -10], elbowL: [-20, 0, 0], elbowR: [-20, 0, 0] }

const SIT: Pose = m({ hipL: [-90, 0, 4], hipR: [-90, 0, -4], kneeL: [90, 0, 0], kneeR: [90, 0, 0], spine: [4, 0, 0] }, { shoulderL: [-30, 0, 8], shoulderR: [-30, 0, -8], elbowL: [-50, 0, 0], elbowR: [-50, 0, 0] })

const SUPINE_ROOT: Pose = { root: [-90, 0, 0] }
const SUPINE: Pose = m(SUPINE_ROOT, { shoulderL: [0, 0, 10], shoulderR: [0, 0, -10], ankleL: [12, 0, 0], ankleR: [12, 0, 0] })
const HOOK: Pose = m(SUPINE, { hipL: [-50, 0, 0], hipR: [-50, 0, 0], kneeL: [100, 0, 0], kneeR: [100, 0, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] })

const BRIDGE: Pose = m(SUPINE, { root: [-112, 0, 0], hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: [76, 0, 0], kneeR: [76, 0, 0], ankleL: [36, 0, 0], ankleR: [36, 0, 0], neck: [20, 0, 0] })

const SIDE_ROOT: Pose = { root: [0, 0, 90] }
const sideArms: Pose = { shoulderR: [-90, 0, 0], elbowR: [-60, 0, 0], shoulderL: [-10, 0, 0], elbowL: [-60, 0, 0] }
const CLAM: Pose = m(SIDE_ROOT, sideArms, { neck: [0, 0, 18], hipL: [-45, 0, 0], hipR: [-45, 0, 0], kneeL: [90, 0, 0], kneeR: [90, 0, 0] })
const SIDE_LONG: Pose = m(SIDE_ROOT, sideArms, { neck: [0, 0, 18], hipR: [-40, 0, 0], kneeR: [90, 0, 0], hipL: [0, 0, 0] })

const QUAD_ROOT: Pose = { root: [90, 0, 0] }
const QUAD: Pose = m(QUAD_ROOT, { neck: [-50, 0, 0], shoulderL: [-90, 0, 0], shoulderR: [-90, 0, 0], hipL: [-90, 0, 2], hipR: [-90, 0, -2], kneeL: [90, 0, 0], kneeR: [90, 0, 0], ankleL: [60, 0, 0], ankleR: [60, 0, 0] })

const walk = (lead: 'L' | 'R', amt = 1): Pose => {
  const f = lead === 'L' ? ['L', 'R'] : ['R', 'L']
  return {
    [`hip${f[0]}`]: [-22 * amt, 0, 0],
    [`knee${f[0]}`]: [6, 0, 0],
    [`ankle${f[0]}`]: [-10 * amt, 0, 0],
    [`hip${f[1]}`]: [14 * amt, 0, 0],
    [`knee${f[1]}`]: [16 * amt, 0, 0],
    [`ankle${f[1]}`]: [16 * amt, 0, 0],
    [`shoulder${f[0]}`]: [16 * amt, 0, f[0] === 'L' ? 6 : -6],
    [`shoulder${f[1]}`]: [-18 * amt, 0, f[1] === 'L' ? 6 : -6],
    elbowL: [-18, 0, 0],
    elbowR: [-18, 0, 0],
  } as Pose
}

const F = (pose: Pose, rest: Omit<Frame, 'pose'> = {}): Frame => ({ pose, ...rest })
const hlL: Seg[] = ['footL', 'archL']

export const POSES: Record<string, Frame[]> = {
  // ── Foot & ankle ──────────────────────────────────────────────────────────
  'short-foot': [
    F(SIT, { view: 'front34', props: [{ type: 'stool' }], hl: ['footL'] }),
    F(SIT, { view: 'front34', props: [{ type: 'stool' }], focus: ['footL', 'shinL'], hl: ['footL'] }),
    F(SIT, { view: 'front34', props: [{ type: 'stool' }], focus: ['footL', 'shinL'], hl: hlL, arrows: [{ at: 'ankleL', dir: [0, 1, 0], len: 18, offset: [-4, -6, 6] }] }),
    F(m(STAND, { ankleL: [0, 0, 0] }), { view: 'front34', hl: hlL }),
  ],
  'toe-yoga': [
    F(SIT, { view: 'front34', props: [{ type: 'stool' }], hl: ['footL', 'footR'] }),
    F(m(SIT, { ankleL: [-8, 0, 0], ankleR: [-8, 0, 0] }), { view: 'front', props: [{ type: 'stool' }], focus: ['footL', 'footR', 'shinL', 'shinR'], hl: ['footL', 'footR'], arrows: [{ at: 'ankleL', dir: [0, 1, 0], len: 14, offset: [-3, -2, 14] }, { at: 'ankleR', dir: [0, 1, 0], len: 14, offset: [3, -2, 14] }] }),
    F(SIT, { view: 'front', props: [{ type: 'stool' }], focus: ['footL', 'footR', 'shinL', 'shinR'], hl: ['footL', 'footR'], arrows: [{ at: 'ankleL', dir: [0, 1, 0], len: 14, offset: [4, -2, 14] }, { at: 'ankleR', dir: [0, 1, 0], len: 14, offset: [-4, -2, 14] }] }),
    F(SIT, { view: 'front34', props: [{ type: 'stool' }], hl: ['footL', 'footR'] }),
  ],
  'heel-raise-ball-squeeze': [
    F(m(STAND, handsToWall), { view: 'back34', props: [{ type: 'wall', side: 'front', gap: 6 }, { type: 'ball', between: ['ankleL', 'ankleR'], r: 4.5 }], hl: ['calfL', 'calfR'] }),
    F(m(STAND, handsToWall, { ankleL: [40, 0, 0], ankleR: [40, 0, 0] }), { view: 'left', props: [{ type: 'wall', side: 'front', gap: 6 }, { type: 'ball', between: ['ankleL', 'ankleR'], r: 4.5 }], hl: ['calfL', 'calfR'], arrows: [{ at: 'kneeL', dir: [0, 1, 0], offset: [0, 0, -18] }] }),
    F(m(STAND, handsToWall, { ankleL: [40, 0, 0], ankleR: [40, 0, 0] }), { view: 'back', props: [{ type: 'wall', side: 'front', gap: 6 }, { type: 'ball', between: ['ankleL', 'ankleR'], r: 4.5 }], hl: ['calfL', 'calfR'], focus: ['shinL', 'shinR', 'footL', 'footR'] }),
    F(m(STAND, handsToWall, { ankleL: [15, 0, 0], ankleR: [15, 0, 0] }), { view: 'left', props: [{ type: 'wall', side: 'front', gap: 6 }, { type: 'ball', between: ['ankleL', 'ankleR'], r: 4.5 }], hl: ['calfL', 'calfR'], arrows: [{ at: 'kneeL', dir: [0, -1, 0], offset: [0, 0, -18] }] }),
  ],
  'single-leg-balance-tripod': [
    F(m(SOFT, { hipR: [-40, 0, 0], kneeR: [70, 0, 0], shoulderR: [-30, 0, -50], elbowR: [-20, 0, 0] }), { view: 'front', props: [{ type: 'wall', side: 'right', gap: 22 }], hl: ['footL'] }),
    F(m(SOFT, { hipR: [-40, 0, 0], kneeR: [70, 0, 0] }), { view: 'front34', focus: ['footL', 'shinL'], hl: hlL }),
    F(m(SOFT, { hipR: [-40, 0, 0], kneeR: [70, 0, 0] }), { view: 'front', hl: ['archL', 'footL', 'vmoL'] }),
    F(m(SOFT, handsOnHips, { hipR: [-40, 0, 0], kneeR: [70, 0, 0] }), { view: 'front', hl: ['hipSideL', 'glutes'] }),
  ],

  // ── Knee ──────────────────────────────────────────────────────────────────
  'quad-set': [
    F(m(SUPINE, { ankleL: [0, 0, 0] }), { view: 'front34', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL'] }),
    F(m(SUPINE, { ankleL: [-15, 0, 0] }), { view: 'left', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL'], arrows: [{ at: 'kneeL', dir: [0, -1, 0], len: 18, offset: [10, 14, 0] }] }),
    F(m(SUPINE, { ankleL: [-15, 0, 0] }), { view: 'top34', focus: ['thighL', 'thighR', 'shinL'], props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['vmoL'] }),
    F(SUPINE, { view: 'front34', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }] }),
  ],
  'short-arc-quad': [
    F(m(SUPINE, { hipL: [-20, 0, 0], kneeL: [32, 0, 0] }), { view: 'left', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL'] }),
    F(m(SUPINE, { hipL: [-20, 0, 0], kneeL: [12, 0, 0], ankleL: [-10, 0, 0] }), { view: 'left', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL', 'vmoL'], arrows: [{ at: 'ankleL', dir: [0, 1, 0], len: 20, offset: [8, 0, 0] }] }),
    F(m(SUPINE, { hipL: [-20, 0, 0], kneeL: [0, 0, 0], ankleL: [-15, 0, 0] }), { view: 'left', props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL', 'vmoL'] }),
    F(m(SUPINE, { hipL: [-20, 0, 0], kneeL: [0, 0, 0], ankleL: [-15, 0, 0] }), { view: 'left', focus: ['thighL', 'shinL', 'footL'], props: [{ type: 'bed' }, { type: 'towel', under: 'kneeL' }], hl: ['thighL'] }),
  ],
  'banded-tke': [
    F(m(STAND, { hipL: [-8, 0, 0], kneeL: [20, 0, 0], ankleL: [-6, 0, 0] }), { view: 'front34', props: [{ type: 'band', from: 'kneeL', dir: [0, 0, 1] }], hl: ['thighL'] }),
    F(m(STAND, { hipL: [-8, 0, 0], kneeL: [20, 0, 0], ankleL: [-6, 0, 0] }), { view: 'left', props: [{ type: 'band', from: 'kneeL', dir: [0, 0, 1] }], hl: ['footL', 'thighL'] }),
    F(m(STAND, { kneeL: [3, 0, 0] }), { view: 'left', props: [{ type: 'band', from: 'kneeL', dir: [0, 0, 1] }], hl: ['thighL', 'vmoL'], arrows: [{ at: 'kneeL', dir: [0, 0, -1], len: 20, offset: [8, 0, -10] }] }),
    F(m(STAND, { hipL: [-8, 0, 0], kneeL: [20, 0, 0], ankleL: [-6, 0, 0] }), { view: 'left', props: [{ type: 'band', from: 'kneeL', dir: [0, 0, 1] }], hl: ['thighL'], arrows: [{ at: 'kneeL', dir: [0, 0, 1], len: 18, offset: [8, 0, 10] }] }),
  ],
  'wall-sit-ball-squeeze': [
    F(m({ hipL: [-45, 0, 0], hipR: [-45, 0, 0], kneeL: [45, 0, 0], kneeR: [45, 0, 0] }, armsDown), { view: 'left', props: [{ type: 'wall', side: 'back' }], hl: ['thighL', 'thighR'] }),
    F(m({ hipL: [-50, 0, 0], hipR: [-50, 0, 0], kneeL: [50, 0, 0], kneeR: [50, 0, 0] }, armsDown), { view: 'front34', props: [{ type: 'wall', side: 'back' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }], hl: ['adductorL', 'adductorR', 'vmoL', 'vmoR'] }),
    F(m({ hipL: [-50, 0, 0], hipR: [-50, 0, 0], kneeL: [50, 0, 0], kneeR: [50, 0, 0] }, armsDown), { view: 'front', props: [{ type: 'wall', side: 'back' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }], hl: ['footL', 'footR'] }),
    F(m({ hipL: [-50, 0, 0], hipR: [-50, 0, 0], kneeL: [50, 0, 0], kneeR: [50, 0, 0] }, armsDown), { view: 'left', props: [{ type: 'wall', side: 'back' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }], hl: ['thighL', 'thighR'] }),
  ],
  'soft-knee-stance': [
    F(LOCKED, { view: 'left', hl: ['shinL', 'thighL'], arrows: [{ at: 'kneeL', dir: [0, 0, -1], len: 18, offset: [10, 0, -8] }] }),
    F(SOFT, { view: 'left', hl: ['thighL', 'hamL'], arrows: [{ at: 'kneeL', dir: [0, 0, 1], len: 14, offset: [10, 0, 10] }] }),
    F(SOFT, { view: 'left', focus: ['footL', 'shinL'], hl: hlL }),
    F(SOFT, { view: 'front34', hl: ['thighL', 'thighR', 'hamL', 'hamR'] }),
  ],
  'single-leg-hinge': [
    F(m(SOFT, { hipR: [-15, 0, 0], kneeR: [40, 0, 0], kneeL: [14, 0, 0] }), { view: 'left', hl: ['hamL'] }),
    F(m(armsDown, { spine: [30, 0, 0], hipL: [-30, 0, 0], kneeL: [16, 0, 0], hipR: [30, 0, 0], kneeR: [8, 0, 0], shoulderL: [-20, 0, 6], shoulderR: [-20, 0, -6] }), { view: 'left', hl: ['hamL', 'glutes'], ground: { foot: 'footL', y: 0 } }),
    F(m(armsDown, { spine: [55, 0, 0], hipL: [-55, 0, 0], kneeL: [18, 0, 0], ankleL: [-8, 0, 0], hipR: [55, 0, 0], kneeR: [4, 0, 0], shoulderL: [-55, 0, 6], shoulderR: [-55, 0, -6], neck: [-30, 0, 0] }), { view: 'left', hl: ['hamL', 'glutes'], ground: { foot: 'footL', y: 0 } }),
    F(m(SOFT, { hipR: [-15, 0, 0], kneeR: [40, 0, 0], kneeL: [14, 0, 0] }), { view: 'left', hl: ['glutes', 'hamL'], arrows: [{ at: 'hipL', dir: [0, 1, 0], len: 22, offset: [12, 0, 0] }], props: [{ type: 'chair', side: 'right', dist: 18 }] }),
  ],
  'slow-step-down': [
    F(m(STAND, { hipR: [-18, 0, 0], kneeR: [10, 0, 0] }), { view: 'left', props: [{ type: 'step', under: 'footL', h: 18 }], ground: { foot: 'footL', y: 18 }, hl: ['thighL'] }),
    F(m(STAND, { hipL: [-30, 0, 0], kneeL: [42, 0, 0], ankleL: [-12, 0, 0], spine: [14, 0, 0], hipR: [-28, 0, 0], kneeR: [10, 0, 0], ankleR: [18, 0, 0] }), { view: 'left', props: [{ type: 'step', under: 'footL', h: 18 }], ground: { foot: 'footL', y: 18 }, hl: ['thighL', 'glutes'], arrows: [{ at: 'hipL', dir: [0, -1, 0], len: 20, offset: [14, 0, 0] }] }),
    F(m(STAND, { hipL: [-30, 0, 0], kneeL: [42, 0, 0], ankleL: [-12, 0, 0], spine: [14, 0, 0], hipR: [-28, 0, 0], kneeR: [10, 0, 0], ankleR: [18, 0, 0] }), { view: 'front', props: [{ type: 'step', under: 'footL', h: 18 }], ground: { foot: 'footL', y: 18 }, hl: ['vmoL', 'archL', 'hipSideL'] }),
    F(m(STAND, { hipL: [-38, 0, 0], kneeL: [56, 0, 0], ankleL: [-16, 0, 0], spine: [18, 0, 0], hipR: [-30, 0, 0], kneeR: [8, 0, 0], ankleR: [-5, 0, 0] }), { view: 'left', props: [{ type: 'step', under: 'footL', h: 18 }], ground: { foot: 'footL', y: 18 }, hl: ['thighL', 'glutes'], arrows: [{ at: 'hipL', dir: [0, 1, 0], len: 20, offset: [14, 0, 0] }] }),
  ],

  // ── Hips ──────────────────────────────────────────────────────────────────
  clamshell: [
    F(CLAM, { view: 'front', props: [{ type: 'mat' }] }),
    F(m(CLAM, { hipL: [-45, 0, 30] }), { view: 'front', props: [{ type: 'mat' }], hl: ['glutes', 'hipSideL'], arrows: [{ at: 'kneeL', dir: [0, 1, 0], len: 18, offset: [0, 10, 0] }] }),
    F(m(CLAM, { hipL: [-45, 0, 30] }), { view: 'top34', props: [{ type: 'mat' }], hl: ['glutes', 'hipSideL'] }),
    F(CLAM, { view: 'front', props: [{ type: 'mat' }], hl: ['hipSideL'], arrows: [{ at: 'kneeL', dir: [0, -1, 0], len: 18, offset: [0, 18, 0] }] }),
  ],
  'side-lying-hip-abduction': [
    F(SIDE_LONG, { view: 'front', props: [{ type: 'mat' }] }),
    F(m(SIDE_LONG, { hipL: [0, -15, 0] }), { view: 'front34', focus: ['shinL', 'footL', 'thighL'], props: [{ type: 'mat' }], hl: ['footL'] }),
    F(m(SIDE_LONG, { hipL: [8, -15, 28] }), { view: 'front', props: [{ type: 'mat' }], hl: ['hipSideL', 'glutes'], arrows: [{ at: 'kneeL', dir: [0, 1, 0], len: 20, offset: [0, 12, 0] }] }),
    F(m(SIDE_LONG, { hipL: [8, -15, 12] }), { view: 'front', props: [{ type: 'mat' }], hl: ['hipSideL'], arrows: [{ at: 'kneeL', dir: [0, -1, 0], len: 18, offset: [0, 18, 0] }] }),
  ],

  // ── Gait ──────────────────────────────────────────────────────────────────
  'feet-close-stance': [
    F(m(SOFT, { hipL: [-4, 0, -2], hipR: [-4, 0, 2] }), { view: 'front', hl: ['footL', 'footR'] }),
    F(m(SOFT, { hipL: [-4, 0, -2], hipR: [-4, 0, 2] }), { view: 'front', focus: ['footL', 'footR', 'shinL', 'shinR'], hl: ['archL', 'archR'], arrows: [{ at: 'ankleL', dir: [0, 1, 0], len: 14, offset: [-6, 0, 0] }, { at: 'ankleR', dir: [0, 1, 0], len: 14, offset: [6, 0, 0] }] }),
    F(m(SOFT, { hipL: [-4, 0, -2], hipR: [-4, 0, 2] }), { view: 'front34', focus: ['footL', 'footR', 'shinL', 'shinR'], hl: ['footL', 'footR'] }),
    F(m(SOFT, { hipL: [-4, 0, -2], hipR: [-4, 0, 2] }), { view: 'left', hl: ['torso', 'pelvis'] }),
  ],
  'kneeling-rockers': [
    F(QUAD, { view: 'left', props: [{ type: 'mat' }] }),
    F(m(QUAD, { root: [70, 0, 0], hipL: [-120, 0, 2], hipR: [-120, 0, -2], kneeL: [140, 0, 0], kneeR: [140, 0, 0], shoulderL: [-162, 0, 0], shoulderR: [-162, 0, 0], neck: [-20, 0, 0] }), { view: 'left', props: [{ type: 'mat' }], hl: ['glutes', 'thighL'], arrows: [{ at: 'root', dir: [0, 0, -1], len: 22, offset: [14, 10, 0] }] }),
    F(m(QUAD, { root: [95, 0, 0], shoulderL: [-75, 0, 0], shoulderR: [-75, 0, 0], hipL: [-80, 0, 2], hipR: [-80, 0, -2], kneeL: [80, 0, 0], kneeR: [80, 0, 0] }), { view: 'left', props: [{ type: 'mat' }], arrows: [{ at: 'root', dir: [0, 0, 1], len: 22, offset: [14, 10, 0] }] }),
    F(m(QUAD, { root: [75, 0, 0], hipL: [-110, 0, 2], hipR: [-110, 0, -2], kneeL: [125, 0, 0], kneeR: [125, 0, 0], shoulderL: [-150, 0, 0], shoulderR: [-150, 0, 0], neck: [-30, 0, 0] }), { view: 'front34', props: [{ type: 'mat' }], hl: ['glutes', 'footL', 'footR'] }),
  ],
  'stable-foot-march': [
    F(m(STAND, { hipR: [-45, 0, 0], kneeR: [60, 0, 0], shoulderL: [-25, 0, 6], shoulderR: [15, 0, -6] }), { view: 'front34' }),
    F(m(STAND, { hipL: [-45, 0, 0], kneeL: [60, 0, 0], shoulderR: [-25, 0, -6], shoulderL: [15, 0, 6] }), { view: 'front', hl: ['footR'], arrows: [{ at: 'kneeR', dir: [1, 0, 0], len: 14, offset: [-8, 0, 8] }] }),
    F(m(STAND, { hipR: [-20, 0, 0], kneeR: [20, 0, 0], ankleR: [-12, 0, 0] }), { view: 'left', focus: ['footR', 'shinR', 'footL'], hl: ['footR'] }),
    F(m(STAND, walk('L', 0.8)), { view: 'front34', hl: ['footL', 'footR'] }),
  ],
  'quiet-heel-walk': [
    F(m(STAND, walk('L', 0.8)), { view: 'left', focus: ['footL', 'footR', 'shinL', 'shinR'], hl: ['footL'] }),
    F(m(STAND, walk('R', 0.8)), { view: 'left', hl: ['footL'] }),
    F(m(STAND, walk('L', 0.8)), { view: 'front', hl: ['footL', 'vmoL'] }),
    F(m(STAND, walk('R', 0.5)), { view: 'front34', hl: ['footL', 'footR'] }),
  ],
  'gait-video-check': [
    F(m(STAND, walk('L', 0.8)), { view: 'back34', props: [{ type: 'phone', at: [0, 95, 150] }] }),
    F(m(STAND, { shoulderL: [-60, 0, 10], elbowL: [-70, 0, 0], shoulderR: [-60, 0, -10], elbowR: [-70, 0, 0], neck: [30, 0, 0] }), { view: 'front34' }),
    F(m(STAND, walk('R', 0.8)), { view: 'front', focus: ['thighR', 'shinR', 'footR', 'shinL'], hl: ['archR', 'vmoR', 'footR'] }),
    F(m(STAND, walk('L', 0.8)), { view: 'front34', props: [{ type: 'phone', at: [0, 95, 150] }] }),
  ],

  // ── More isometrics ───────────────────────────────────────────────────────
  'glute-bridge-hold': [
    F(HOOK, { view: 'left', props: [{ type: 'mat' }] }),
    F(BRIDGE, { view: 'left', props: [{ type: 'mat' }], hl: ['glutes'], arrows: [{ at: 'root', dir: [0, 1, 0], len: 20, offset: [14, 0, 0] }] }),
    F(BRIDGE, { view: 'front34', props: [{ type: 'mat' }], hl: ['glutes', 'hamL', 'hamR'] }),
    F(HOOK, { view: 'left', props: [{ type: 'mat' }], arrows: [{ at: 'root', dir: [0, -1, 0], len: 18, offset: [14, 18, 0] }] }),
  ],
  'split-squat-hold': [
    F(m(STAND, { hipL: [-25, 0, 0], hipR: [20, 0, 0], kneeR: [8, 0, 0], ankleR: [25, 0, 0], ankleL: [-4, 0, 0] }), { view: 'left' }),
    F(m(STAND, { hipL: [-80, 0, 0], kneeL: [85, 0, 0], ankleL: [-5, 0, 0], hipR: [10, 0, 0], kneeR: [95, 0, 0], ankleR: [55, 0, 0] }), { view: 'left', hl: ['thighL', 'glutes'], arrows: [{ at: 'root', dir: [0, -1, 0], len: 20, offset: [16, 0, 0] }] }),
    F(m(STAND, { hipL: [-80, 0, 0], kneeL: [85, 0, 0], ankleL: [-5, 0, 0], hipR: [10, 0, 0], kneeR: [95, 0, 0], ankleR: [55, 0, 0] }), { view: 'front', hl: ['vmoL', 'archL'] }),
    F(m(STAND, { hipL: [-80, 0, 0], kneeL: [85, 0, 0], ankleL: [-5, 0, 0], hipR: [10, 0, 0], kneeR: [95, 0, 0], ankleR: [55, 0, 0] }), { view: 'front34', hl: ['thighL', 'glutes'] }),
  ],
  'adductor-squeeze': [
    F(HOOK, { view: 'front34', props: [{ type: 'mat' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }] }),
    F(HOOK, { view: 'front', props: [{ type: 'mat' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }], hl: ['adductorL', 'adductorR'], arrows: [{ at: 'kneeL', dir: [-1, 0, 0], len: 16, offset: [22, 0, 0] }, { at: 'kneeR', dir: [1, 0, 0], len: 16, offset: [-22, 0, 0] }] }),
    F(HOOK, { view: 'top34', props: [{ type: 'mat' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }], hl: ['adductorL', 'adductorR', 'torso'] }),
    F(HOOK, { view: 'front34', props: [{ type: 'mat' }, { type: 'ball', between: ['kneeL', 'kneeR'], r: 7 }] }),
  ],
}
