import type { Answers } from './types'
import { travelTo, type Place, type Travel } from './places'

/** Who is coming, as counts the cost model can use. */
export interface Party {
  /** The couple plus everyone in the wedding party who travels with them. */
  travellers: number
  /** Everyone at the meal, including the couple. */
  guests: number
  /** True when there's a celebration beyond the immediate family. */
  celebration: boolean
  hasKids: boolean
}

export function partyFrom(answers: Answers): Party {
  const groups = answers.guests ?? []
  const named = answers.people?.filter((p) => p.name.trim() || p.role.trim()).length ?? 0
  const kids = groups.includes('kids') ? Math.max(2, answers.people?.filter((p) => p.age !== undefined && p.age < 18).length ?? 0) : 0
  const parent = groups.includes('parent') ? 1 : 0
  const travellers = 2 + Math.max(kids + parent, named)
  const friends = groups.includes('friends') ? 12 : 0
  const everyone = groups.includes('everyone') ? 100 : 0
  return {
    travellers,
    guests: travellers + friends + everyone,
    celebration: friends + everyone > 0,
    hasKids: kids > 0,
  }
}

export const NIGHTS: Record<Travel, number> = { drive: 4, 'domestic-flight': 5, international: 7 }

export interface Trim {
  id: string
  label: string
  detail: string
}

export const TRIMS: readonly Trim[] = [
  { id: 'photographer-officiates', label: 'A photographer who can also marry you', detail: 'Many elopement photographers are ordained.' },
  { id: 'shorter-coverage', label: 'Shorter photo coverage', detail: 'Around four hours instead of a full day.' },
  { id: 'diy-flowers', label: 'Make your own flowers', detail: 'From a local market or greenhouse.' },
  { id: 'fewer-nights', label: 'Two fewer nights', detail: 'Same day, shorter stay.' },
  { id: 'rent-outfits', label: 'Rent or buy pre-loved for the wedding party', detail: 'Your own outfits stay as they are.' },
]

export interface CostLine {
  id: string
  label: string
  low: number
  high: number
}

export interface Estimate {
  low: number
  high: number
  lines: CostLine[]
  nights: number
  travel: Travel
}

/** A rough, honest range for a board at a place. Trims are ids from TRIMS. */
export function estimate(answers: Answers, place: Place, trims: readonly string[] = []): Estimate {
  const party = partyFrom(answers)
  const travel = travelTo(answers.homeRegion, place)
  const on = (id: string) => trims.includes(id)
  const nights = Math.max(2, NIGHTS[travel] - (on('fewer-nights') ? 2 : 0))
  const k = place.costIndex
  const extraParty = party.travellers - 2

  const photo = on('shorter-coverage') ? [1800, 3500] : [2800, 5500]
  const officiant = on('photographer-officiates') ? [0, 0] : [250, 700]
  const outfitsPerExtra = on('rent-outfits') ? [80, 200] : [150, 400]
  const flowersBase = party.celebration ? [1500, 4000] : [150, 450]
  const flowers = on('diy-flowers') ? [flowersBase[0] * 0.4, flowersBase[1] * 0.5] : flowersBase
  const travelPerPerson: Record<Travel, [number, number]> = {
    drive: [50, 100],
    'domestic-flight': [300, 600],
    international: [700, 1300],
  }
  const venue = party.celebration ? [3000, 12000] : [100, 600]
  const mealPerHead = party.celebration ? [90, 180] : [0, 0]

  const lines: CostLine[] = [
    { id: 'photo', label: 'Photographer', low: photo[0] * k, high: photo[1] * k },
    { id: 'officiant', label: 'Officiant', low: officiant[0] * k, high: officiant[1] * k },
    { id: 'outfits', label: 'Outfits and alterations', low: 1200 + extraParty * outfitsPerExtra[0], high: 2500 + extraParty * outfitsPerExtra[1] },
    { id: 'flowers', label: 'Flowers', low: flowers[0] * k, high: flowers[1] * k },
    { id: 'stay', label: `Stay, ${nights} nights`, low: place.lodgingPerNight[0] * nights, high: place.lodgingPerNight[1] * nights },
    { id: 'food', label: 'Food while you are there', low: party.travellers * nights * 30 * k, high: party.travellers * nights * 60 * k },
    { id: 'travel', label: 'Getting there', low: party.travellers * travelPerPerson[travel][0], high: party.travellers * travelPerPerson[travel][1] },
    { id: 'venue', label: party.celebration ? 'Venue' : 'Permits and fees', low: venue[0] * k, high: venue[1] * k },
  ]
  if (party.celebration) {
    lines.push({ id: 'reception', label: `Dinner for ${party.guests}`, low: party.guests * mealPerHead[0] * k, high: party.guests * mealPerHead[1] * k })
  }
  const rounded = lines.map((l) => ({ ...l, low: roundTo(l.low, 50), high: roundTo(l.high, 50) }))
  return {
    low: rounded.reduce((s, l) => s + l.low, 0),
    high: rounded.reduce((s, l) => s + l.high, 0),
    lines: rounded,
    nights,
    travel,
  }
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

/** "$6.5k" style, to the nearest half thousand. */
export function formatThousands(amount: number): string {
  if (amount < 1000) return `$${Math.max(0, Math.round(amount / 50) * 50)}`
  const k = Math.round(amount / 500) / 2
  return `$${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)}k`
}

export function formatRange(low: number, high: number): string {
  return `${formatThousands(low)} to ${formatThousands(high)}`
}
