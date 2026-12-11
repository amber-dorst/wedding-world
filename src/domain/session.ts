import type {
  Answers,
  DateCertainty,
  Distance,
  FlowerStyleId,
  GuestGroup,
  LandscapeId,
  MotifKind,
  OutfitId,
  RegionId,
  TimeOfDay,
} from './types'

/** The design session, as data. Screens render from this; nothing here knows about React. */

export const CHAPTERS = [
  { id: 'story', name: 'Your story' },
  { id: 'people', name: 'Your people' },
  { id: 'timing', name: 'Timing' },
  { id: 'where', name: 'Where' },
  { id: 'look', name: 'The look' },
  { id: 'moments', name: 'The moments' },
  { id: 'day', name: 'The day' },
] as const

export type ChapterId = (typeof CHAPTERS)[number]['id']

export interface Option<V extends string = string> {
  value: V
  label: string
}

/** Fields a chip step reads and writes. */
export type ChoiceField =
  | 'motifKind'
  | 'words'
  | 'guests'
  | 'dateCertainty'
  | 'homeRegion'
  | 'distance'
  | 'landscape'
  | 'flowers'
  | 'timeOfDay'

export type StepKind =
  | 'single'
  | 'multi'
  | 'text'
  | 'palette'
  | 'people'
  | 'timing'
  | 'worlds'
  | 'outfits'
  | 'tension'
  | 'rituals'
  | 'day'

export interface Step {
  id: string
  chapter: ChapterId
  kind: StepKind
  title: string
  help?: string
  field?: ChoiceField
  options?: readonly Option[]
  /** For multi steps: the most a couple can pick. */
  max?: number
  /** For tension steps: which of the generated pairs this step shows (0-based). */
  tensionIndex?: number
  /** Optional steps never block Next. */
  optional?: boolean
}

export const MOTIF_KINDS: readonly Option<MotifKind>[] = [
  { value: 'song', label: 'The song we slow-dance to' },
  { value: 'place', label: 'A place that feels like ours' },
  { value: 'how-we-met', label: 'The way we met' },
  { value: 'ring', label: 'A ring or an heirloom' },
  { value: 'words', label: 'Something we always say' },
  { value: 'date', label: 'A date we keep' },
]

/** The follow-up to each kind of story: its own question, and an example that fits it. */
export const MOTIF_PROMPTS: Readonly<Record<MotifKind, { title: string; help: string; example: string }>> = {
  song: {
    title: 'Which song, and where were you?',
    help: 'The song, and the moment it became yours.',
    example: 'Harvest Moon, in our first kitchen',
  },
  place: {
    title: 'Where is it, and what is it like there?',
    help: 'The light, the weather, what you do there.',
    example: 'The lake cabin, fog in October',
  },
  'how-we-met': {
    title: 'How did it start?',
    help: 'Where you were and what you remember first.',
    example: 'A rained-out ferry, one umbrella',
  },
  ring: {
    title: 'Describe it',
    help: 'The colours, the stone, where it came from.',
    example: "Grandma's gold band, worn soft",
  },
  words: {
    title: 'What do you always say?',
    help: 'The line, and what it means to you two.',
    example: '"Go on, then." Before every trip',
  },
  date: {
    title: 'Which date, and what happened?',
    help: 'The day, the season, what it felt like.',
    example: 'June 3rd, when the power went out',
  },
}

/** Example closing lines, picked by the first word the couple chose for themselves. */
const LINE_EXAMPLES: Readonly<Record<string, string>> = {
  fearless: 'Wherever this goes, we go first.',
  tender: 'Home was always the two of us.',
  wild: 'No map. Just us.',
  quiet: 'All we needed was this.',
  playful: 'Still laughing. Still dancing.',
  classic: 'Then, now, always.',
  moody: 'Let it storm. We were built for weather.',
  bright: 'Every day a little more light.',
  free: 'Come as you are.',
  elegant: 'Simply, completely, us.',
  earthy: 'Rooted, and still growing.',
  romantic: 'It was always you.',
}

/** A step's title and help, shaped by what the couple has already said. */
export function stepCopy(step: Step, answers: Answers): { title: string; help?: string } {
  if (step.id === 'motif-text' && answers.motif) {
    const prompt = MOTIF_PROMPTS[answers.motif.kind]
    return { title: prompt.title, help: prompt.help }
  }
  return { title: step.title, help: step.help }
}

/** The greyed example in a text step: always one that fits this couple's own answers. */
export function textExample(step: Step, answers: Answers): string {
  if (step.id === 'motif-text') return MOTIF_PROMPTS[answers.motif?.kind ?? 'song'].example
  const first = answers.words?.[0]
  return (first && LINE_EXAMPLES[first]) || 'Here we go, together.'
}

export const WORDS: readonly Option[] = [
  { value: 'fearless', label: 'Fearless' },
  { value: 'tender', label: 'Tender' },
  { value: 'wild', label: 'Wild' },
  { value: 'quiet', label: 'Quiet' },
  { value: 'playful', label: 'Playful' },
  { value: 'classic', label: 'Classic' },
  { value: 'moody', label: 'Moody' },
  { value: 'bright', label: 'Bright' },
  { value: 'free', label: 'Free' },
  { value: 'elegant', label: 'Elegant' },
  { value: 'earthy', label: 'Earthy' },
  { value: 'romantic', label: 'Romantic' },
]

export const GUEST_GROUPS: readonly Option<GuestGroup>[] = [
  { value: 'just-us', label: 'Just us two' },
  { value: 'kids', label: 'Our kids' },
  { value: 'parent', label: 'A parent' },
  { value: 'friends', label: 'Close friends' },
  { value: 'everyone', label: 'Everyone (100+)' },
]

export const DATE_CERTAINTY: readonly Option<DateCertainty>[] = [
  { value: 'exact', label: 'Exact date' },
  { value: 'month', label: 'Just a month' },
  { value: 'depends', label: 'It depends' },
]

export const REGIONS: readonly Option<RegionId>[] = [
  { value: 'us-midwest', label: 'US Midwest' },
  { value: 'us-northeast', label: 'US Northeast' },
  { value: 'us-south', label: 'US South' },
  { value: 'us-west', label: 'US West' },
  { value: 'canada', label: 'Canada' },
  { value: 'mexico-caribbean', label: 'Mexico and the Caribbean' },
  { value: 'uk-ireland', label: 'UK and Ireland' },
  { value: 'europe', label: 'Europe' },
  { value: 'asia', label: 'Asia' },
  { value: 'australia-nz', label: 'Australia and New Zealand' },
]

export const DISTANCES: readonly Option<Distance>[] = [
  { value: 'close', label: 'Close to home' },
  { value: 'drive', label: 'Worth a drive' },
  { value: 'fly', label: 'Somewhere we fly to' },
]

export const LANDSCAPES: readonly Option<LandscapeId>[] = [
  { value: 'cliffs-water', label: 'Cliffs over water' },
  { value: 'woods', label: 'Deep woods' },
  { value: 'desert', label: 'Open desert' },
  { value: 'city', label: 'A rooftop in the city' },
  { value: 'garden', label: 'A garden in bloom' },
  { value: 'ballroom', label: 'A grand ballroom' },
  { value: 'beach', label: 'Barefoot on sand' },
  { value: 'chapel', label: 'A stone chapel' },
]

export const FLOWER_STYLES: readonly Option<FlowerStyleId>[] = [
  { value: 'dark', label: 'Dark and dramatic' },
  { value: 'wild', label: 'Wild, like you picked them' },
  { value: 'lush', label: 'Lush and soft' },
  { value: 'white', label: 'White and simple' },
  { value: 'architectural', label: 'Architectural and modern' },
]

export const TIMES_OF_DAY: readonly Option<TimeOfDay>[] = [
  { value: 'morning', label: 'Morning light' },
  { value: 'midday', label: 'Midday' },
  { value: 'golden-hour', label: 'Golden hour' },
  { value: 'after-dark', label: 'After dark' },
]

export const OUTFITS: readonly Option<OutfitId>[] = [
  { value: 'dress', label: 'A dress' },
  { value: 'suit', label: 'A suit' },
  { value: 'something-else', label: 'Something else' },
]

export const STEPS: readonly Step[] = [
  {
    id: 'motif-kind',
    chapter: 'story',
    kind: 'single',
    field: 'motifKind',
    options: MOTIF_KINDS,
    title: 'Start with one thing only you two would understand',
    help: 'Your whole world grows from it: colours, place, the day.',
  },
  {
    id: 'motif-text',
    chapter: 'story',
    kind: 'text',
    title: 'Tell us about it, in a few words',
    help: 'The colours, the feeling, where it came from.',
  },
  {
    id: 'words',
    chapter: 'story',
    kind: 'multi',
    field: 'words',
    options: WORDS,
    max: 3,
    title: 'The two of you, in three words',
    help: 'Pick up to three.',
  },
  {
    id: 'palette',
    chapter: 'story',
    kind: 'palette',
    title: 'Your colours',
    help: 'We started from what you told us. Swap any colour.',
  },
  {
    id: 'guests',
    chapter: 'people',
    kind: 'multi',
    field: 'guests',
    options: GUEST_GROUPS,
    title: "Who's standing with you?",
    help: 'Pick all that fit. This sets the size of the day.',
  },
  {
    id: 'people',
    chapter: 'people',
    kind: 'people',
    title: 'Give everyone a part',
    help: 'Suggestions, not rules. Change any of them.',
    optional: true,
  },
  {
    id: 'date-certainty',
    chapter: 'timing',
    kind: 'single',
    field: 'dateCertainty',
    options: DATE_CERTAINTY,
    title: 'How sure is the date?',
  },
  {
    id: 'timing',
    chapter: 'timing',
    kind: 'timing',
    title: 'When are you thinking?',
    help: "A month is plenty. We'll work every deadline back from it.",
  },
  {
    id: 'home',
    chapter: 'where',
    kind: 'single',
    field: 'homeRegion',
    options: REGIONS,
    title: "Where's home?",
    help: 'So we know what counts as close.',
  },
  {
    id: 'distance',
    chapter: 'where',
    kind: 'single',
    field: 'distance',
    options: DISTANCES,
    title: 'Near home, or somewhere new?',
  },
  {
    id: 'landscape',
    chapter: 'where',
    kind: 'single',
    field: 'landscape',
    options: LANDSCAPES,
    title: 'Where are you standing?',
  },
  {
    id: 'worlds',
    chapter: 'where',
    kind: 'worlds',
    title: 'Three worlds for you',
    help: 'Each with an estimated cost. Choose one.',
  },
  {
    id: 'outfits',
    chapter: 'look',
    kind: 'outfits',
    title: 'What are you each wearing?',
    help: 'One for each of you. Your look is written for what you choose.',
    optional: true,
  },
  { id: 'tension-1', chapter: 'look', kind: 'tension', tensionIndex: 0, title: 'This or that', optional: true },
  { id: 'tension-2', chapter: 'look', kind: 'tension', tensionIndex: 1, title: 'This or that', optional: true },
  {
    id: 'flowers',
    chapter: 'look',
    kind: 'single',
    field: 'flowers',
    options: FLOWER_STYLES,
    title: 'Your flowers are...',
  },
  {
    id: 'rituals',
    chapter: 'moments',
    kind: 'rituals',
    title: 'Small things only you would do',
    help: 'Ideas from your story, your people and your place. Keep any you like.',
    optional: true,
  },
  {
    id: 'line',
    chapter: 'moments',
    kind: 'text',
    title: 'Your line',
    help: 'In your own words. It closes your board and every card.',
    optional: true,
  },
  {
    id: 'time-of-day',
    chapter: 'day',
    kind: 'single',
    field: 'timeOfDay',
    options: TIMES_OF_DAY,
    title: 'When do you say the words?',
  },
  {
    id: 'day',
    chapter: 'day',
    kind: 'day',
    title: 'Your day, worked back from the light',
    optional: true,
  },
]

export function chapterIndex(chapter: ChapterId): number {
  return CHAPTERS.findIndex((c) => c.id === chapter)
}

/** The current values of a chip step, as a list. */
export function readChoice(field: ChoiceField, answers: Answers): string[] {
  switch (field) {
    case 'motifKind':
      return answers.motif ? [answers.motif.kind] : []
    case 'words':
      return [...(answers.words ?? [])]
    case 'guests':
      return [...(answers.guests ?? [])]
    default: {
      const value = answers[field]
      return value ? [value] : []
    }
  }
}

/** The answer patch for a chip step's new values. */
export function writeChoice(field: ChoiceField, answers: Answers, values: readonly string[]): Partial<Answers> {
  const first = values[0]
  switch (field) {
    case 'motifKind':
      return first ? { motif: { kind: first as MotifKind, description: answers.motif?.description ?? '' } } : {}
    case 'words':
      return { words: [...values] }
    case 'guests':
      return { guests: values as GuestGroup[] }
    case 'dateCertainty':
      return { dateCertainty: first as DateCertainty }
    case 'homeRegion':
      return { homeRegion: first as RegionId }
    case 'distance':
      return { distance: first as Distance }
    case 'landscape':
      return { landscape: first as LandscapeId }
    case 'flowers':
      return { flowers: first as FlowerStyleId }
    case 'timeOfDay':
      return { timeOfDay: first as TimeOfDay }
  }
}

/** Toggles a value in a chip step, respecting single choice and the multi-step maximum. */
export function toggleChoice(step: Step, current: readonly string[], value: string): string[] {
  if (step.kind === 'single') return [value]
  if (current.includes(value)) return current.filter((v) => v !== value)
  // "Just us two" excludes every other group, and the other groups exclude it.
  if (step.field === 'guests') {
    if (value === 'just-us') return ['just-us']
    current = current.filter((v) => v !== 'just-us')
  }
  if (step.max !== undefined && current.length >= step.max) return [...current.slice(1), value]
  return [...current, value]
}

/** True when a step has what it needs for Next. Optional steps are always done. */
export function isStepDone(step: Step, answers: Answers): boolean {
  if (step.optional) return true
  switch (step.kind) {
    case 'single':
    case 'multi':
      return step.field ? readChoice(step.field, answers).length > 0 : false
    case 'text':
      return step.id === 'motif-text' ? Boolean(answers.motif?.description.trim()) : Boolean(answers.line?.trim())
    case 'palette':
      return (answers.palette?.length ?? 0) > 0
    case 'timing':
      return Boolean(answers.timing?.planA)
    case 'worlds':
      return Boolean(answers.placeId)
    default:
      return true
  }
}
