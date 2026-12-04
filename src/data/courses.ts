import { STRETCH_BY_ID, type Stretch } from './stretches'

export interface CourseItem {
  id: string
  /** override the move's default dose for this course */
  dose?: string
  /** a cue specific to this course */
  cue?: string
}

export interface CoursePhase {
  title: string
  days: number
  focus: string
  session: CourseItem[]
}

export interface NoteSection {
  title: string
  kind: 'about' | 'walk' | 'stand' | 'gym' | 'warn' | 'info'
  items: string[]
}

export interface Course {
  id: string
  title: string
  tagline: string
  tone: 'orange' | 'yellow' | 'mint' | 'blue' | 'pink' | 'lilac'
  minutes: number
  level: 1 | 2 | 3
  who: string
  phases: CoursePhase[]
  notes: NoteSection[]
  /** Strength work to add to your next workout (from the exercise library). */
  strength?: { intro: string; items: CourseItem[] }
  sources?: { label: string; url: string }[]
  disclaimer?: string
}

export const COURSES: Course[] = [
  {
    id: 'five-a-day',
    title: '5 Minutes a Day',
    tagline: 'Five stretches, five minutes, three weeks. The habit that sticks.',
    tone: 'yellow',
    minutes: 5,
    level: 1,
    who: 'Anyone starting out. Everything is standing or on a chair: no floor, no kneeling, no gear beyond a chair and a wall.',
    phases: [
      {
        title: 'Week 1: Unlock',
        days: 7,
        focus: 'Whole-body basics to find out where you’re tight.',
        session: [
          { id: 'standing-lateral-stretch' },
          { id: 'side-neck-stretch' },
          { id: 'chair-upper-body-stretch' },
          { id: 'standing-hip-flexors' },
          { id: 'standing-gastrocnemius-calf-stretch' },
        ],
      },
      {
        title: 'Week 2: Legs & hips',
        days: 7,
        focus: 'The muscles sitting tightens most.',
        session: [
          { id: 'calf-stretch-hands-against-wall' },
          { id: 'standing-elevated-quad-stretch' },
          { id: 'chair-leg-extended-stretch' },
          { id: 'standing-soleus-and-achilles-stretch' },
          { id: 'standing-hip-flexors' },
        ],
      },
      {
        title: 'Week 3: Spine & shoulders',
        days: 7,
        focus: 'Open the chest, free the upper back.',
        session: [
          { id: 'shoulder-stretch' },
          { id: 'standing-biceps-stretch' },
          { id: 'upper-back-stretch' },
          { id: 'spinal-stretch' },
          { id: 'chin-to-chest-stretch' },
        ],
      },
    ],
    strength: {
      intro: 'Stretching pairs best with a little strength. Two or three times a week, add these to a workout (or do them straight after your 5 minutes).',
      items: [
        { id: 'bodyweight-squat', dose: '2 × 12' },
        { id: 'incline-push-up-medium', dose: '2 × 10' },
        { id: 'butt-lift-bridge', dose: '2 × 12' },
        { id: 'dead-bug', dose: '2 × 8 each side' },
      ],
    },
    notes: [
      {
        title: 'How to make it stick',
        kind: 'info',
        items: [
          'Attach it to something you already do: after brushing your teeth, before your first coffee.',
          'Missed a day? Just do the next one. The course waits for you.',
          'Ease into mild tension and breathe out slowly. Stretching should never hurt.',
        ],
      },
    ],
  },

  {
    id: 'desk-undo',
    title: 'Desk Undo',
    tagline: 'Ten minutes to reverse eight hours of sitting.',
    tone: 'lilac',
    minutes: 10,
    level: 1,
    who: 'Office workers, students, gamers: anyone hunched at a screen.',
    phases: [
      {
        title: 'Week 1: Neck & chest',
        days: 7,
        focus: 'Undo forward head and rounded shoulders.',
        session: [
          { id: 'side-neck-stretch' },
          { id: 'chin-to-chest-stretch' },
          { id: 'chest-and-front-of-shoulder-stretch' },
          { id: 'upper-back-stretch' },
          { id: 'standing-hip-flexors' },
          { id: 'chair-lower-back-stretch' },
        ],
      },
      {
        title: 'Week 2: Hips & back',
        days: 7,
        focus: 'Wake the glutes that sitting switches off.',
        session: [
          { id: 'elbows-back' },
          { id: 'dynamic-chest-stretch' },
          { id: 'kneeling-hip-flexor' },
          { id: 'cat-stretch' },
          { id: 'butt-lift-bridge', dose: '2 × 12' },
          { id: 'childs-pose' },
        ],
      },
    ],
    strength: {
      intro: 'Sitting weakens the upper back and glutes. Add these to your next workout to hold the posture the stretches open up.',
      items: [
        { id: 'band-pull-apart', dose: '3 × 15', cue: 'Squeeze the shoulder blades together, don’t shrug.' },
        { id: 'external-rotation-with-band', dose: '2 × 12 each side' },
        { id: 'butt-lift-bridge', dose: '3 × 12' },
        { id: 'dead-bug', dose: '2 × 8 each side' },
      ],
    },
    notes: [
      {
        title: 'Through the workday',
        kind: 'info',
        items: [
          'Every 30–45 minutes, stand up for one minute. Movement beats perfect posture.',
          'Screen at eye height, feet flat, hips slightly higher than knees.',
        ],
      },
    ],
  },

  {
    id: 'goata-foundations',
    title: 'GOATA-Style Foundations',
    tagline: 'Feet close, inner ankle high, walk like you’re built to. Four weeks from the ground up.',
    tone: 'mint',
    minutes: 12,
    level: 1,
    who: 'Anyone curious about GOATA-style movement, or whose feet and knees cave in when they walk.',
    disclaimer:
      'Inspired by principles GOATA Movement describes publicly. StretchMax is not affiliated with GOATA. For the official method, start with their free course at goatamovement.com.',
    phases: [
      {
        title: 'Week 1: Ground & feet',
        days: 7,
        focus: 'Start on the floor, like GOATA beginners do: decompress, wake up the feet.',
        session: [
          { id: 'kneeling-rockers' },
          { id: 'short-foot', dose: '5 × 10s each foot' },
          { id: 'toe-yoga' },
          { id: 'feet-close-stance', dose: '2 × 60s' },
          { id: 'childs-pose' },
        ],
      },
      {
        title: 'Week 2: Standing foundation',
        days: 7,
        focus: 'Own the tripod foot and the high inner ankle while standing.',
        session: [
          { id: 'feet-close-stance' },
          { id: 'single-leg-balance-tripod' },
          { id: 'heel-raise-ball-squeeze' },
          { id: 'calf-stretch-hands-against-wall' },
          { id: 'kneeling-hip-flexor' },
        ],
      },
      {
        title: 'Week 3: Moving foundation',
        days: 7,
        focus: 'Let the leg rotate over a stable foot.',
        session: [
          { id: 'stable-foot-march' },
          { id: 'single-leg-hinge' },
          { id: 'butt-lift-bridge', dose: '3 × 12' },
          { id: 'worlds-greatest-stretch' },
          { id: 'quiet-heel-walk' },
        ],
      },
      {
        title: 'Week 4: Walk it',
        days: 7,
        focus: 'Take it into real walking, and film yourself to check.',
        session: [
          { id: 'quiet-heel-walk', dose: '3–5 min' },
          { id: 'slow-step-down' },
          { id: 'single-leg-balance-tripod', dose: '3 × 30s each leg, eyes closed' },
          { id: 'side-lying-hip-abduction' },
          { id: 'gait-video-check' },
        ],
      },
    ],
    strength: {
      intro: 'Build the strength behind the positions. Add these to your next workout: slow, controlled, feet close and inner ankle high.',
      items: [
        { id: 'single-leg-hinge', cue: 'Arch up, knee soft, hips square.' },
        { id: 'slow-step-down' },
        { id: 'bodyweight-squat', dose: '3 × 8, feet close', cue: 'Feet about a fist apart, inner ankles high: squat only as deep as you can keep the arch.' },
        { id: 'heel-raise-ball-squeeze' },
      ],
    },
    notes: [
      {
        title: 'The core ideas',
        kind: 'about',
        items: [
          'Feet close, not wide. Wide stances let the arch collapse.',
          'Inner ankle bone high: the arch is a dome you hold up, not a floor you crash onto.',
          'Tripod foot: heel, base of big toe, base of little toe all share the load.',
          'Don’t twist the foot to point it straight. Keep the foot quiet and let the leg rotate above it.',
          'Head and torso stack over the foot that has the weight.',
        ],
      },
      {
        title: 'How people actually start',
        kind: 'info',
        items: [
          'Begin on the ground: rocking, decompression and foot work before loading standing patterns.',
          'Change one thing at a time. Standing feet-close with a high inner ankle is the first habit.',
          'Film yourself walking towards the camera and replay it at 0.25×. It’s the honest feedback loop.',
          'Expect it to feel strange: new positions feel “wrong” for a couple of weeks.',
        ],
      },
      {
        title: 'Walking cues',
        kind: 'walk',
        items: [
          'Heel lightly brushes the ground first, like striking a match, not slamming.',
          'Short, quiet steps. If you can hear your feet, you’re crashing.',
          'Step as if on the corners of a rectangle, not a tightrope.',
          'Push off through the big toe at the end of each step.',
        ],
      },
      {
        title: 'Keep it honest',
        kind: 'warn',
        items: [
          'GOATA is a coaching method with limited published research. Treat cues as experiments: keep what helps.',
          'Don’t overcorrect onto the outside edge of your foot. The big-toe ball must stay heavy.',
        ],
      },
    ],
    sources: [
      { label: 'GOATA Movement: free “What is GOATA” course', url: 'https://goatamovement.com' },
      { label: 'How to walk like a GOATA (Arc)', url: 'https://arcapp.co/blog/how-to-walk-like-a-goata' },
      { label: 'Ground-based GOATA warm-up (PDF)', url: 'https://pepdigital.s3.us-east-2.amazonaws.com/The+Athletic+Recode+System/Daily+Preparation+Series/Ground+Based+GOATA+Warm-Up+(1).pdf' },
    ],
  },

  {
    id: 'knee-stability',
    title: 'Knee Stability',
    tagline: 'Stop the ankle caving in, switch the VMO on early, and stop the knee snapping back. Six weeks.',
    tone: 'orange',
    minutes: 20,
    level: 2,
    who: 'Ankles that roll in when you walk (over-pronation), knees that cave inwards (knock knees), a late-firing VMO, or a knee that hyperextends.',
    disclaimer:
      'Built from physio-style programming and research on foot and hip training for knee alignment. It doesn’t replace your physio: show them this plan, and stop anything that causes sharp or increasing pain. Not for use within 6 weeks of knee surgery or an acute knee injury unless your physio OKs it.',
    phases: [
      {
        title: 'Weeks 1–2: Switch on',
        days: 14,
        focus: 'Wake up the VMO and foot muscles, and learn what a “soft” knee feels like. Mostly on the bed or floor.',
        session: [
          { id: 'quad-set', cue: 'Feel the inner-knee teardrop switch on first.' },
          { id: 'short-arc-quad' },
          { id: 'short-foot' },
          { id: 'clamshell' },
          { id: 'butt-lift-bridge', dose: '3 × 12', cue: 'Knees stay hip-width: don’t let them fall in.' },
          { id: 'soft-knee-stance', dose: '2 × 60s' },
          { id: 'calf-stretch-hands-against-wall', cue: 'Tight calves force the ankle to roll in. Keep the arch up while you stretch.' },
        ],
      },
      {
        title: 'Weeks 3–4: Control',
        days: 14,
        focus: 'Hold the arch and the knee line while standing and under light load.',
        session: [
          { id: 'banded-tke' },
          { id: 'heel-raise-ball-squeeze' },
          { id: 'wall-sit-ball-squeeze' },
          { id: 'side-lying-hip-abduction' },
          { id: 'monster-walk', dose: '3 × 10 steps each way', cue: 'Toes forward, knees pushing out against the band.' },
          { id: 'single-leg-balance-tripod' },
          { id: 'standing-soleus-and-achilles-stretch' },
        ],
      },
      {
        title: 'Weeks 5–6: Load & walk',
        days: 14,
        focus: 'Single-leg strength and taking it into how you walk.',
        session: [
          { id: 'slow-step-down' },
          { id: 'single-leg-hinge', cue: 'Keep the knee softly bent the whole time: this is anti-hyperextension training.' },
          { id: 'single-leg-glute-bridge', dose: '3 × 10 each side' },
          { id: 'heel-raise-ball-squeeze', dose: '3 × 10 single-leg, slow' },
          { id: 'single-leg-balance-tripod', dose: '3 × 30s each leg, eyes closed' },
          { id: 'quiet-heel-walk', dose: '3–5 min' },
          { id: 'kneeling-hip-flexor' },
        ],
      },
    ],
    strength: {
      intro: 'Once you’re through weeks 1–2, add these to your next leg workout (2–3 times a week). Single-leg and slow beats heavy.',
      items: [
        { id: 'step-up-with-knee-raise', dose: '3 × 8 each leg', cue: 'Knee tracks over the 2nd toe, arch up, and don’t snap the standing knee straight at the top.' },
        { id: 'squats-with-bands', dose: '3 × 10', cue: 'Band above the knees: push the knees out against it the whole time.' },
        { id: 'monster-walk', dose: '3 × 10 steps each way' },
        { id: 'single-leg-glute-bridge', dose: '3 × 10 each side' },
        { id: 'calf-raises-with-bands', dose: '3 × 12', cue: 'Rise through the big toe; ankles don’t roll out.' },
        { id: 'ball-leg-curl', dose: '3 × 10', cue: 'Strong hamstrings protect a hyperextending knee.' },
      ],
    },
    notes: [
      {
        title: 'What’s going on',
        kind: 'about',
        items: [
          'When your ankle rolls in, the shin rotates inwards and takes the knee with it. That’s the knock-knee look when you walk.',
          'The fix is a chain: strong foot (arch), strong hip (glute med holds the knee out), and a VMO that fires on time.',
          'Feeling the side of your hips work when you correct your feet is a good sign. That’s glute med doing its job.',
          'Rolling all your weight onto the outside of the foot is an overcorrection. The goal is the middle: tripod foot.',
        ],
      },
      {
        title: 'Walking cues',
        kind: 'walk',
        items: [
          'Land heel first, softly, then roll to the big toe: keep the inner ankle “high” as the weight comes on.',
          'Foot points roughly straight ahead. A small natural toe-out (5–10°) is normal; a big duck-foot isn’t.',
          'Knee travels over your 2nd–3rd toe on every step. Imagine headlights on your kneecaps pointing forward.',
          'Push off through the big toe, not the outside edge.',
          'Short, quiet steps while you learn. Practise for 2–3 minutes a few times a day, not all day.',
          'Hyperextending knee: as you push off and stand on that leg, keep it “straight but soft”. Don’t snap it back.',
        ],
      },
      {
        title: 'Standing cues',
        kind: 'stand',
        items: [
          'Feet hip-width or a little closer, weight spread over heel, big toe and little toe.',
          'Lift the arch gently (short foot), and don’t roll onto the outside edge.',
          'Unlock your knees: straight-looking but not pushed back. Check side-on in a mirror.',
          'Squeeze your glutes lightly for a few seconds now and then; it pulls the knees into line.',
          'Avoid “hanging” on one hip with that knee locked back. Shift weight evenly.',
        ],
      },
      {
        title: 'Gym & exercise tips',
        kind: 'gym',
        items: [
          'Leg extensions: control the last 30° of straightening and pause 1–2s at the top with the thigh squeezed. Lower slowly. Stop just short of lockout on the hyperextending knee.',
          'Squats and lunges: knee tracks over the 2nd toe, arch stays up. If the knee dives in, reduce depth or load.',
          'Add a mini-band above the knees on squats and bridges for a few sets: pushing out trains glute med.',
          'Calf raises: rise through the big toe and 2nd toe. Don’t let the ankles roll out at the top.',
          'Bed isometrics (quad sets, short-arc quads) can be done every day, even on rest days.',
          'Single-leg work beats double-leg work for alignment. Most of this course is single-leg on purpose.',
          'Progress slowly: add reps or slow the tempo before adding weight.',
        ],
      },
      {
        title: 'See your physio if',
        kind: 'warn',
        items: [
          'Pain is sharp, gets worse over the week, or the knee swells or gives way.',
          'You feel clicking with pain, locking, or numbness.',
          'After 6 weeks there’s no change. They may add taping, orthotics or a different plan.',
        ],
      },
    ],
    sources: [
      { label: 'Cömert & Gruber (2025): exercise for knee & foot alignment, Sports 13(2):52', url: 'https://mdpi.com/2075-4663/13/2/52' },
      { label: 'Sahabuddin et al. (2021): hip & ankle exercise for dynamic knee valgus, PeerJ', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8265381/' },
      { label: 'Dynamic knee valgus: modifiable factors & training (review)', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7664395/' },
      { label: 'Brookbush Institute: VMO activation', url: 'https://brookbushinstitute.com/articles/vmo-activation' },
    ],
  },
]

export const COURSE_BY_ID = Object.fromEntries(COURSES.map((c) => [c.id, c])) as Record<string, Course>

export const totalDays = (c: Course) => c.phases.reduce((n, p) => n + p.days, 0)

/** Phase + session for a 0-based day index. */
export function dayPlan(c: Course, day: number) {
  let d = day
  for (const [i, p] of c.phases.entries()) {
    if (d < p.days) return { phase: p, phaseIndex: i, dayInPhase: d }
    d -= p.days
  }
  const last = c.phases[c.phases.length - 1]
  return { phase: last, phaseIndex: c.phases.length - 1, dayInPhase: last.days - 1 }
}

export function sessionMoves(items: CourseItem[]): { item: CourseItem; move: Stretch }[] {
  return items.flatMap((item) => {
    const move = STRETCH_BY_ID[item.id]
    return move ? [{ item, move }] : []
  })
}
