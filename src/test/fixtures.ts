import type { Answers } from '../domain/types'

/** A finished board, modelled on the founder's own North Shore plan. */
export const NORTH_SHORE: Answers = {
  motif: { kind: 'ring', description: 'Opal, white at the center, wrapped in black' },
  words: ['moody', 'wild', 'tender'],
  palette: [
    { name: 'Storm white', hex: '#F6F5F2' },
    { name: 'Black diamond', hex: '#15191D' },
    { name: 'Slate', hex: '#4D5B64' },
    { name: 'Lake fog', hex: '#9AA6AD' },
    { name: 'Garnet', hex: '#6B1C27' },
  ],
  guests: ['kids', 'parent'],
  people: [
    { name: 'Emily', role: 'Carries the rings' },
    { name: 'Jackson', role: 'Stands with James' },
  ],
  dateCertainty: 'month',
  timing: { planA: { year: 2028, month: 10 }, planB: { year: 2029, month: 6 } },
  homeRegion: 'us-midwest',
  distance: 'drive',
  landscape: 'cliffs-water',
  worldId: 'storm-lighthouse',
  placeId: 'split-rock',
  tensions: { 'show-or-warm': 'both' },
  flowers: 'dark',
  rituals: ['shore-stones'],
  line: 'Simul, tempestas sumus.',
  timeOfDay: 'golden-hour',
  budget: { feedback: 'about-right', trims: [], accepted: { low: 6500, high: 14500 } },
}
