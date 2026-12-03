export type RegionId =
  | 'neck'
  | 'shoulders'
  | 'chest'
  | 'upper-back'
  | 'arms'
  | 'wrists'
  | 'core'
  | 'lower-back'
  | 'hips'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'knees'
  | 'calves'
  | 'ankles'

export type RegionGroup = 'upper' | 'core' | 'lower'

export interface Region {
  id: RegionId
  name: string
  /** Short anatomical hint shown in callouts */
  muscles: string
  group: RegionGroup
  /** Block colour token used for chips + map highlight */
  tone: 'orange' | 'yellow' | 'mint' | 'blue' | 'pink' | 'lilac'
  blurb: string
}

export const REGIONS: Region[] = [
  { id: 'neck', name: 'Neck', muscles: 'Upper traps · levator scapulae · SCM', group: 'upper', tone: 'lilac', blurb: 'Undo desk-hunch and phone-neck tension.' },
  { id: 'shoulders', name: 'Shoulders', muscles: 'Deltoids · rotator cuff', group: 'upper', tone: 'blue', blurb: 'Free up overhead reach and rotation.' },
  { id: 'chest', name: 'Chest', muscles: 'Pec major · pec minor', group: 'upper', tone: 'pink', blurb: 'Open the front line, fix rounded shoulders.' },
  { id: 'upper-back', name: 'Upper Back', muscles: 'Rhomboids · mid traps · thoracic spine', group: 'upper', tone: 'mint', blurb: 'Mobilise the thoracic spine between the blades.' },
  { id: 'arms', name: 'Arms', muscles: 'Triceps · biceps · forearms', group: 'upper', tone: 'yellow', blurb: 'Lengthen the arms after lifting or typing.' },
  { id: 'wrists', name: 'Wrists', muscles: 'Wrist flexors & extensors', group: 'upper', tone: 'orange', blurb: 'Keyboard, climbing and push-up prep.' },
  { id: 'core', name: 'Core', muscles: 'Rectus abdominis · obliques', group: 'core', tone: 'yellow', blurb: 'Side-bend and extension for the trunk.' },
  { id: 'lower-back', name: 'Lower Back', muscles: 'Erector spinae · QL', group: 'core', tone: 'blue', blurb: 'Decompress after sitting or lifting.' },
  { id: 'hips', name: 'Hips', muscles: 'Hip flexors · adductors · rotators', group: 'lower', tone: 'orange', blurb: 'The #1 tight spot for anyone who sits.' },
  { id: 'glutes', name: 'Glutes', muscles: 'Glute max · glute med · piriformis', group: 'lower', tone: 'pink', blurb: 'Release the engine of the posterior chain.' },
  { id: 'quads', name: 'Quads', muscles: 'Rectus femoris · vastus group', group: 'lower', tone: 'mint', blurb: 'Front-of-thigh length for knees and hips.' },
  { id: 'hamstrings', name: 'Hamstrings', muscles: 'Biceps femoris · semitendinosus', group: 'lower', tone: 'lilac', blurb: 'Touch your toes. Then go further.' },
  { id: 'knees', name: 'Knees', muscles: 'Joint mobility · patellar tendon', group: 'lower', tone: 'yellow', blurb: 'Gentle range-of-motion for happy knees.' },
  { id: 'calves', name: 'Calves', muscles: 'Gastrocnemius · soleus', group: 'lower', tone: 'blue', blurb: 'Runners, walkers, heel-wearers: this one’s yours.' },
  { id: 'ankles', name: 'Ankles & Feet', muscles: 'Tibialis · ankle joint · plantar fascia', group: 'lower', tone: 'orange', blurb: 'Squat deeper, land softer.' },
]

export const REGION_BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<RegionId, Region>

export const GROUP_LABEL: Record<RegionGroup, string> = {
  upper: 'Upper body',
  core: 'Trunk',
  lower: 'Lower body',
}
