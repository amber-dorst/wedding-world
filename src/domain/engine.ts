import type { Answers, GuestGroup, Person, Swatch, WorldId } from './types'
import { isDarkPalette } from './colour'
import { estimate, partyFrom, type Estimate } from './estimate'
import { PLACES, travelTo, type Place, type Travel } from './places'
import { WORLDS, getWorld } from './worlds'

/** The scripted designer: turns answers into suggestions. Deterministic, so it is easy to test. */

const WORD_WORLDS: Record<string, readonly WorldId[]> = {
  fearless: ['storm-lighthouse', 'city-after-dark'],
  tender: ['garden-romance', 'classic-ivory'],
  wild: ['forest-witch', 'desert-moon', 'storm-lighthouse'],
  quiet: ['forest-witch', 'candlelit-cathedral'],
  playful: ['golden-coast', 'garden-romance'],
  classic: ['classic-ivory', 'candlelit-cathedral'],
  moody: ['storm-lighthouse', 'candlelit-cathedral', 'forest-witch'],
  bright: ['golden-coast', 'garden-romance'],
  free: ['desert-moon', 'golden-coast'],
  elegant: ['classic-ivory', 'city-after-dark'],
  earthy: ['forest-witch', 'desert-moon'],
  romantic: ['garden-romance', 'candlelit-cathedral'],
}

const LANDSCAPE_WORLD: Record<string, WorldId> = {
  'cliffs-water': 'storm-lighthouse',
  woods: 'forest-witch',
  desert: 'desert-moon',
  city: 'city-after-dark',
  garden: 'garden-romance',
  ballroom: 'classic-ivory',
  beach: 'golden-coast',
  chapel: 'candlelit-cathedral',
}

function seasonWorlds(month: number): readonly WorldId[] {
  if (month === 10 || month === 11) return ['storm-lighthouse', 'forest-witch']
  if (month === 12 || month <= 2) return ['candlelit-cathedral', 'city-after-dark']
  if (month <= 5) return ['garden-romance', 'classic-ivory']
  return ['golden-coast', 'desert-moon']
}

/** Scores every world from the couple's answers. Highest first; ties keep the PRD's order. */
export function rankWorlds(answers: Answers): { id: WorldId; score: number }[] {
  const score = new Map<WorldId, number>(WORLDS.map((w) => [w.id, 0]))
  const add = (id: WorldId, points: number) => score.set(id, (score.get(id) ?? 0) + points)
  for (const word of answers.words ?? []) for (const id of WORD_WORLDS[word] ?? []) add(id, 1)
  if (answers.landscape) add(LANDSCAPE_WORLD[answers.landscape], 3)
  if (answers.palette?.length) {
    const dark = isDarkPalette(answers.palette.map((s) => s.hex))
    const group: WorldId[] = dark
      ? ['storm-lighthouse', 'candlelit-cathedral', 'city-after-dark', 'forest-witch']
      : ['garden-romance', 'classic-ivory', 'golden-coast', 'desert-moon']
    for (const id of group) add(id, 1)
  }
  if (answers.timing) for (const id of seasonWorlds(answers.timing.planA.month)) add(id, 1)
  return WORLDS.map((w) => ({ id: w.id, score: score.get(w.id) ?? 0 })).sort((a, b) => b.score - a.score)
}

export interface Candidate {
  place: Place
  worldId: WorldId
  travel: Travel
  estimate: Estimate
  /** Short neutral facts to show beside the estimate. */
  facts: string[]
  /** Safety note when children are coming. */
  warning?: string
  /** Why this place suits the couple, in a sentence (from the designer, when it ran). */
  why?: string
}

/** Three places to compare, all from the couple's best-matching world where possible. */
export function candidates(answers: Answers, count = 3): Candidate[] {
  const ranked = rankWorlds(answers).map((r) => r.id)
  const wantsClose = answers.distance === 'close' || answers.distance === 'drive'

  const fit = (place: Place): number => {
    const travel = travelTo(answers.homeRegion, place)
    let points = 0
    if (answers.landscape && place.landscapes.includes(answers.landscape)) points += 2
    if (wantsClose && travel === 'drive') points += 3
    if (wantsClose && travel === 'domestic-flight') points += 1
    if (answers.distance === 'fly' && travel !== 'drive') points += 2
    return points
  }

  const chosen: { place: Place; worldId: WorldId }[] = []
  for (const worldId of ranked) {
    const options = PLACES.filter((p) => p.worlds.includes(worldId) && !chosen.some((c) => c.place.id === p.id))
      .map((p) => ({ p, f: fit(p) }))
      .sort((a, b) => b.f - a.f)
    for (const { p } of options) {
      if (chosen.length >= count) break
      chosen.push({ place: p, worldId })
    }
    if (chosen.length >= count) break
  }

  // "Somewhere we fly to" pulls places away from home. Keep one nearer option among the first
  // three shown, if a place in their own region fits the same world and landscape, so they can compare.
  const home = answers.homeRegion
  const shown = Math.min(3, chosen.length)
  if (answers.distance === 'fly' && home && shown === 3 && !chosen.slice(0, shown).some((c) => c.place.region === home)) {
    const worldId = chosen[0].worldId
    const near = PLACES.find((p) => p.region === home && p.worlds.includes(worldId) && (!answers.landscape || p.landscapes.includes(answers.landscape)))
    if (near) {
      const rest = chosen.filter((c) => c.place.id !== near.id)
      chosen.splice(0, chosen.length, ...rest.slice(0, shown - 1), { place: near, worldId }, ...rest.slice(shown - 1))
      chosen.length = Math.min(chosen.length, count)
    }
  }

  return describeCandidates(answers, chosen)
}

/** Estimates, facts and safety notes for a chosen set of places. */
export function describeCandidates(answers: Answers, chosen: readonly { place: Place; worldId: WorldId; why?: string }[]): Candidate[] {
  const party = partyFrom(answers)
  const estimates = chosen.map((c) => estimate(answers, c.place))
  const cheapest = Math.min(...estimates.map((e) => e.low))
  return chosen.map((c, i) => {
    const e = estimates[i]
    const facts = [travelLabel(e.travel), `${e.nights} nights`]
    if (e.low === cheapest && chosen.length > 1) facts.push('Lowest cost of these')
    return {
      place: c.place,
      worldId: c.worldId,
      travel: e.travel,
      estimate: e,
      facts,
      warning: party.hasKids ? c.place.kidNote : undefined,
      ...(c.why ? { why: c.why } : {}),
    }
  })
}

function travelLabel(travel: Travel): string {
  return travel === 'drive' ? 'A drive from home' : travel === 'domestic-flight' ? 'A short flight' : 'Passports needed'
}

/** Colours named in the couple's own words, matched to swatches. */
const COLOUR_WORDS: readonly [RegExp, Swatch][] = [
  [/\b(white|opal|snow)\b/i, { name: 'Storm white', hex: '#F6F5F2' }],
  [/\b(ivory|cream|pearl)\b/i, { name: 'Ivory', hex: '#FAF6EC' }],
  [/\b(black|onyx|jet|dark)\b/i, { name: 'Black diamond', hex: '#15191D' }],
  [/\b(grey|gray|slate|stone|storm)\b/i, { name: 'Superior slate', hex: '#4D5B64' }],
  [/\b(fog|mist|silver)\b/i, { name: 'Fog', hex: '#9AA6AD' }],
  [/\b(red|burgundy|wine|ruby|garnet)\b/i, { name: 'Burgundy bloom', hex: '#6B1C27' }],
  [/\b(gold|golden|amber|honey)\b/i, { name: 'Old gold', hex: '#A68A4B' }],
  [/\b(green|emerald|moss|forest|pine)\b/i, { name: 'Moss', hex: '#4B5A3A' }],
  [/\b(sage|olive)\b/i, { name: 'Sage leaf', hex: '#A7B59A' }],
  [/\b(blue|sapphire|navy|ocean|sea)\b/i, { name: 'Navy', hex: '#1E2A44' }],
  [/\b(teal|seafoam|aqua|turquoise)\b/i, { name: 'Seafoam', hex: '#9CC5BE' }],
  [/\b(pink|blush|rose)\b/i, { name: 'Dusty rose', hex: '#C98F8F' }],
  [/\b(purple|plum|violet)\b/i, { name: 'Plum', hex: '#5A3550' }],
  [/\b(lavender|lilac)\b/i, { name: 'Lavender', hex: '#C7B8D8' }],
  [/\b(orange|rust|copper|autumn|fall)\b/i, { name: 'Rust', hex: '#A4502E' }],
  [/\b(sand|beige|tan|desert)\b/i, { name: 'Sand', hex: '#E3D3BC' }],
  [/\b(coral|sunset|peach)\b/i, { name: 'Sunset coral', hex: '#E08A6C' }],
]

/**
 * Five swatches: colours named in the motif first, then the best-matching world's palette.
 * Returns where each colour came from so the screen can explain it.
 */
export function suggestPalette(answers: Answers): { palette: Swatch[]; fromWords: number } {
  const text = answers.motif?.description ?? ''
  const named: Swatch[] = []
  for (const [pattern, swatch] of COLOUR_WORDS) {
    if (pattern.test(text) && !named.some((s) => s.hex === swatch.hex)) named.push(swatch)
  }
  const world = getWorld(rankWorlds(answers)[0].id)
  const fill = world.palette.filter((s) => !named.some((n) => n.hex === s.hex))
  const palette = [...named.slice(0, 5), ...fill].slice(0, 5)
  return { palette, fromWords: Math.min(named.length, 5) }
}

/** Every swatch from every world, for swapping. */
export const SWATCH_LIBRARY: readonly Swatch[] = WORLDS.flatMap((w) => w.palette)

/** Suggested parts for the people coming. Names are left for the couple to fill in. */
export function suggestPeople(guests: readonly GuestGroup[]): Person[] {
  const people: Person[] = []
  if (guests.includes('kids')) {
    people.push({ name: '', role: 'Carries the rings' })
    people.push({ name: '', role: 'Stands with you' })
  }
  if (guests.includes('parent')) people.push({ name: '', role: 'Witness, and the first hug after' })
  if (guests.includes('friends')) people.push({ name: '', role: 'Reads something short' })
  if (guests.includes('everyone')) people.push({ name: '', role: 'Keeps the day running' })
  return people
}
