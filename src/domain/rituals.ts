import type { Answers } from './types'
import { getPlace } from './places'
import { partyFrom } from './estimate'

export interface Ritual {
  id: string
  title: string
  detail: string
}

/** Rituals drawn from the couple's story, people and place. Always at least four. */
export function suggestRituals(answers: Answers): Ritual[] {
  const party = partyFrom(answers)
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  const landscapes = place?.landscapes ?? []
  const list: Ritual[] = []
  if (landscapes.includes('cliffs-water') || landscapes.includes('beach')) {
    list.push({ id: 'shore-stones', title: 'A stone from the shore for each of you', detail: `${party.travellers} stones, kept together after` })
  }
  if (party.hasKids) list.push({ id: 'kids-promises', title: 'A promise to each child', detail: 'So they are part of the vows, not just the audience' })
  if (landscapes.includes('woods') || answers.worldId === 'forest-witch') {
    list.push({ id: 'handfasting', title: 'Handfasting', detail: 'Your hands tied with a cord. It is where "tying the knot" comes from' })
  }
  if (answers.motif?.kind === 'ring') list.push({ id: 'ring-warming', title: 'Ring warming', detail: 'Everyone holds the rings for a moment before the vows' })
  if (answers.motif?.kind === 'song') list.push({ id: 'our-song', title: 'Your song, played live', detail: 'For the walk in, or the first dance' })
  if (answers.motif?.kind === 'how-we-met') list.push({ id: 'our-story', title: 'Your story in two minutes', detail: 'The officiant opens with how you met' })
  if (party.celebration) list.push({ id: 'guest-wishes', title: 'Wishes in a book', detail: 'Guests write one line each, read on your first anniversary' })
  list.push({ id: 'letters', title: 'Letters to each other', detail: 'Written beforehand, read that night' })
  list.push({ id: 'first-look', title: 'A first look, just the two of you', detail: 'A quiet moment before anyone else sees you' })
  list.push({ id: 'time-capsule', title: 'A small time capsule', detail: 'Open it on your fifth anniversary' })
  return list
}
