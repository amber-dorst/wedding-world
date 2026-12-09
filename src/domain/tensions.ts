import type { Answers, World } from './types'
import { getPlace, type Place } from './places'
import { partyFrom } from './estimate'
import { getWorld } from './worlds'

/** A this-or-that pair, with a third option that keeps both. */
export interface Tension {
  id: string
  question: string
  a: { label: string; detail: string }
  b: { label: string; detail: string }
  both: { label: string; detail: string }
}

interface Context {
  answers: Answers
  world?: World
  place?: Place
  cold: boolean
  outdoor: boolean
  windy: boolean
}

const RULES: readonly { when: (c: Context) => boolean; tension: Tension }[] = [
  {
    when: (c) => c.cold && c.outdoor,
    tension: {
      id: 'show-or-warm',
      question: 'Show the outfit, or stay warm?',
      a: { label: 'Show it', detail: 'Nothing over the neckline or the back' },
      b: { label: 'Stay warm', detail: 'A jacket, cape or long sleeves over it' },
      both: { label: 'Both: let the drama come from a veil, cape or coat', detail: 'Something long that moves in the wind, thermal layers underneath, a warm layer between photos.' },
    },
  },
  {
    when: (c) => ['storm-lighthouse', 'candlelit-cathedral', 'city-after-dark'].includes(c.world?.id ?? '') || (c.answers.words ?? []).includes('moody'),
    tension: {
      id: 'black-or-white',
      question: 'All black, or classic white?',
      a: { label: 'All black', detail: 'Black gown or suit, nothing pale' },
      b: { label: 'Classic white', detail: 'White or ivory, timeless' },
      both: { label: 'Both: white at the centre, wrapped in black', detail: 'Ivory or white, with black lace, a black veil or black accents.' },
    },
  },
  {
    // Only when one of them is wearing a dress, or they have not said.
    when: (c) => c.windy && (!c.answers.outfits?.length || c.answers.outfits.includes('dress')),
    tension: {
      id: 'veil-or-wind',
      question: 'A long veil, or something the wind can’t take?',
      a: { label: 'A long veil', detail: 'Cathedral length, made to fly' },
      b: { label: 'Wind-proof', detail: 'Flowers or a pin in the hair' },
      both: { label: 'Both: long for photos, pinned for the vows', detail: 'Wear the long veil for portraits and take it off for the ceremony.' },
    },
  },
  {
    when: (c) => partyFrom(c.answers).celebration,
    tension: {
      id: 'intimate-or-party',
      question: 'Intimate, or a big celebration?',
      a: { label: 'Intimate', detail: 'Only the closest people' },
      b: { label: 'Celebration', detail: 'Everyone, a long dinner, dancing' },
      both: { label: 'Both: a small ceremony, a big dinner after', detail: 'Vows with just a few people, then everyone joins for the evening.' },
    },
  },
  {
    when: (c) => partyFrom(c.answers).hasKids,
    tension: {
      id: 'formal-or-kids',
      question: 'Formal, or built around the kids?',
      a: { label: 'Formal', detail: 'A proper ceremony, everyone in their places' },
      b: { label: 'Around the kids', detail: 'Short, relaxed, room to run' },
      both: { label: 'Both: short and formal, then theirs', detail: 'Fifteen minutes of ceremony, then the afternoon is for them.' },
    },
  },
  {
    when: () => true,
    tension: {
      id: 'traditional-or-ours',
      question: 'Traditional vows, or your own?',
      a: { label: 'Traditional', detail: 'Words people have said for centuries' },
      b: { label: 'Our own', detail: 'Written by the two of you' },
      both: { label: 'Both: your own, ending on one old line', detail: 'Write your vows, then close with a line you both love.' },
    },
  },
]

function isCold(month: number, lat: number): boolean {
  // The tropics have no cold season to dress for.
  if (Math.abs(lat) < 23.5) return false
  const northernWinter = month >= 10 || month <= 4
  return lat >= 0 ? northernWinter : !northernWinter
}

/** The pairs that matter for this couple, most relevant first, at most `max`. */
export function generateTensions(answers: Answers, max = 2): Tension[] {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  const world = answers.worldId ? getWorld(answers.worldId) : undefined
  const month = answers.timing?.planA.month ?? 6
  const landscapes = place?.landscapes ?? (answers.landscape ? [answers.landscape] : [])
  const outdoor = !landscapes.every((l) => l === 'ballroom' || l === 'chapel' || l === 'city')
  const context: Context = {
    answers,
    world,
    place,
    cold: isCold(month, place?.lat ?? 45),
    outdoor,
    windy: landscapes.some((l) => l === 'cliffs-water' || l === 'beach' || l === 'desert'),
  }
  return RULES.filter((r) => r.when(context))
    .slice(0, max)
    .map((r) => r.tension)
}

/** The look in parts: one line per outfit, then the this-or-that choices they made. */
export function lookParts(answers: Answers): { outfits: string[]; choices: string[] } | undefined {
  if (!answers.worldId) return undefined
  const world = getWorld(answers.worldId)
  // Every chosen pair counts, even if the situation that raised it is not known here (a shared board has no month).
  const choices = RULES.map((r) => r.tension)
    .filter((t) => answers.tensions?.[t.id])
    .map((t) => {
      const choice = answers.tensions?.[t.id]
      return choice === 'a' ? t.a.label : choice === 'b' ? t.b.label : t.both.label.replace(/^Both: /, '')
    })
  const cap = (p: string) => p.charAt(0).toUpperCase() + p.slice(1)
  return { outfits: outfitLines(world, answers.outfits).map(cap), choices: choices.map(cap) }
}

/** A sentence describing the look, from the world and the couple's choices. */
export function describeLook(answers: Answers): string | undefined {
  const parts = lookParts(answers)
  return parts ? [...parts.outfits, ...parts.choices].join('. ') : undefined
}

/** One line per kind of outfit they are wearing. When they have not said, a dress and a suit, so nobody is assumed. */
export function outfitLines(world: World, outfits: Answers['outfits']): string[] {
  const kinds = [...new Set(outfits?.length ? outfits : (['dress', 'suit'] as const))]
  if (outfits?.length === 2 && kinds.length === 1) return [`Both of you: ${world.looks[kinds[0]]}`]
  return kinds.map((k) => world.looks[k])
}
