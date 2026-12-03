import type { RegionId } from './regions'

/**
 * Massage gun (percussive therapy) guide. General-wellness guidance compiled from
 * manufacturer guides and physio write-ups; not medical advice. Research on
 * percussion is still thin: it helps short-term range of motion and soreness
 * feelings, it doesn't "break up knots" or flush toxins.
 */

export interface GunGoal {
  id: string
  label: string
  /** when you'd use it */
  when: string
  primary: RegionId[]
  secondary: RegionId[]
  time: string
  speed: 'Low' | 'Low–medium' | 'Medium'
  steps: string[]
}

export const GUN_GOALS: GunGoal[] = [
  {
    id: 'desk',
    label: 'Desk neck & shoulders',
    when: 'Stiff after hours at a screen',
    primary: ['neck', 'upper-back'],
    secondary: ['shoulders', 'chest'],
    time: '30–60s per side',
    speed: 'Low',
    steps: [
      'Ball or cushion head, lowest speed.',
      'Upper traps: the meaty ridge between neck and shoulder. Stay on the muscle, behind and to the side of the neck — never the front.',
      'Between the shoulder blades: either side of the spine, not on it. A fork head straddles the spine safely.',
      'Front of the shoulder and chest (below the collarbone, outside the armpit), 30s each.',
      'Finish with a chin tuck and a doorway chest stretch.',
    ],
  },
  {
    id: 'warmup',
    label: 'Pre-workout warm-up',
    when: '2–3 min before training',
    primary: ['quads', 'glutes', 'calves'],
    secondary: ['hamstrings', 'hips'],
    time: '15–30s per muscle',
    speed: 'Medium',
    steps: [
      'Short and brisk: you want the muscle awake, not relaxed.',
      'Sweep slowly up and down the muscles you’re about to train, 15–30s each.',
      'Don’t sit on one spot. Keep it moving.',
      'Follow with a real warm-up: light sets, leg swings, the movement itself.',
    ],
  },
  {
    id: 'recovery',
    label: 'Post-workout legs',
    when: 'After training or a long walk',
    primary: ['quads', 'hamstrings', 'calves'],
    secondary: ['glutes', 'hips'],
    time: '60–120s per muscle',
    speed: 'Low–medium',
    steps: [
      'Ball head. Let the gun float: its own weight is enough pressure.',
      'Work each big muscle for 1–2 minutes, gliding slowly along the muscle fibres.',
      'Pause 10–15s on a tender (not painful) spot, then move on.',
      'Never more than about 2 minutes on one muscle. More isn’t better and can bruise.',
    ],
  },
  {
    id: 'knee',
    label: 'Knee & hip support',
    when: 'Alongside the Knee Stability course',
    primary: ['glutes', 'quads'],
    secondary: ['hips', 'calves'],
    time: '45–60s per area',
    speed: 'Low',
    steps: [
      'Side of the hip (glute med, just below the hip bone) and the outer glute: 45–60s each.',
      'Quads: the middle and outer thigh. Stop a hand’s width above the kneecap.',
      'Outer thigh (IT band area): low speed, light pressure, keep moving. It’s tendon-like tissue, so it won’t “release”; go easy.',
      'Calves and inner thigh (adductors), then do your activation drills straight after: the gun loosens, the drills train.',
    ],
  },
  {
    id: 'calves',
    label: 'Tight calves & feet',
    when: 'Runners, standing all day, flat feet',
    primary: ['calves', 'ankles'],
    secondary: ['hamstrings'],
    time: '60s per calf, 30s per foot',
    speed: 'Low–medium',
    steps: [
      'Calf: sit with the leg relaxed. Glide from just below the back of the knee down to above the Achilles.',
      'Fork head works both sides of the calf at once.',
      'Sole of the foot: cushion or ball head, lowest speed, avoid the heel bone itself.',
      'Skip the Achilles tendon and the shin bone. Finish with a calf stretch against a wall.',
    ],
  },
  {
    id: 'back',
    label: 'Lower back & glutes',
    when: 'Achy after sitting or lifting',
    primary: ['glutes', 'lower-back'],
    secondary: ['hamstrings', 'hips'],
    time: '60s per side',
    speed: 'Low',
    steps: [
      'Start with the glutes: many “low back” aches ease when the glutes relax.',
      'Lower back: only the thick muscles either side of the spine, never the spine or the bony bits.',
      'Stay above the pelvis bone and below the ribs; skip the soft area at the sides (kidneys).',
      'Finish with a knees-to-chest stretch or child’s pose.',
    ],
  },
]

export interface Attachment {
  name: string
  use: string
}
export const ATTACHMENTS: Attachment[] = [
  { name: 'Ball', use: 'The all-rounder. Big muscles: quads, glutes, hamstrings, back. Start here.' },
  { name: 'Flat', use: 'Dense muscles and broad areas: chest, upper back, whole thigh.' },
  { name: 'Fork (U-shape)', use: 'Straddles the spine, Achilles or calf to work both sides at once.' },
  { name: 'Bullet / cone', use: 'Small trigger points: feet, palms. Very focused, so low speed and short bursts.' },
  { name: 'Cushion / soft', use: 'Sensitive or bony areas, and first-timers. Gentlest option.' },
]

export interface AvoidZone {
  where: string
  why: string
}
export const AVOID: AvoidZone[] = [
  { where: 'Front and sides of the neck', why: 'Major arteries, nerves and your throat. Only work the back of the shoulders.' },
  { where: 'Spine, skull and bones', why: 'Hammering bone hurts and can bruise. Stay on muscle.' },
  { where: 'Joints (kneecap, elbow, ankle bones)', why: 'Ligaments and nerves sit close to the surface.' },
  { where: 'Armpit, groin and inner elbow', why: 'Nerves, lymph nodes and blood vessels run close to the skin.' },
  { where: 'Belly and lower sides of the back', why: 'Organs (including the kidneys) aren’t protected by muscle there.' },
  { where: 'Face and head', why: 'Not designed for it.' },
  { where: 'Injuries, bruises, swelling, varicose veins', why: 'Fresh injuries need rest, not percussion. Ask a professional.' },
]

export const DONT_USE_IF = [
  'You have, or might have, a blood clot (DVT), or take blood thinners',
  'You’re pregnant (check with your midwife or doctor first)',
  'You have a pacemaker, osteoporosis, a recent fracture or surgery',
  'An area is numb, tingling, hot, swollen or recently injured',
]

export const BASICS = [
  { k: 'Pressure', v: 'Let the gun float. Its weight is enough. Pushing hard hits bone and bruises.' },
  { k: 'Speed', v: 'Start on the lowest setting. Go up only if it feels comfortable.' },
  { k: 'Movement', v: 'Glide slowly along the muscle, about 2–3 cm per second. Pause on tender spots for 10–15s.' },
  { k: 'Time', v: '15–30s per muscle to warm up; 1–2 min to recover. Whole session: about 10–15 min max.' },
  { k: 'Feel', v: 'Pleasant to “good-sore”, never sharp. Tingling or numbness = stop and move off that spot.' },
]
