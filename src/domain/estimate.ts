import type { Answers, RegionId } from './types'
import { flightKm, travelTo, type Place, type Travel } from './places'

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

/**
 * Price ranges in US dollars, checked December 2026 against 2025-2026 sources. Each range is wide
 * enough to cover the sources it names; docs/COSTS.md has the URLs and the reasoning.
 */
export const COSTS = {
  /** Full day. The Knot 2026 Real Weddings Study (avg $3,000); Zola 2025-26 (avg $4,400, most $3,500-5,300); elopement photographers' full-day packages. */
  photoFullDay: [2800, 6000],
  /** About four hours. Thumbtack 2025 ($122-450 an hour); elopement photographers' 3-4 hour packages ($1,200-3,300). */
  photoShort: [1200, 3200],
  /** Zola officiant guide, Oct 2025 (avg $200-450; civil $50-500; professional $300-800); The Knot 2025 (avg $240-260). */
  officiant: [150, 600],
  /** Elopement bouquet and a buttonhole. Florists' elopement packages ($89-795); Zola bouquet guide ($100-350 a bouquet). */
  flowersElopement: [150, 500],
  /** Up to 50 guests: personal flowers and a few tables. Florists' micro-wedding packages; Thumbtack 2025. */
  flowersSmall: [800, 2500],
  /** Over 50 guests. The Knot 2026 Real Weddings Study (avg $2,800). */
  flowersLarge: [2000, 4500],
  /** Both of the couple's outfits with alterations. The Knot 2025-26 (dress avg $2,000-2,100; alterations $700-1,000); Zola 2024-25 (alterations $150-800); suits $300-600 off the rack plus $50-150 tailoring. */
  coupleOutfits: [1000, 4000],
  /** Each other person in the wedding party, bought. The Knot 2025 (tux rental avg $205, $150-300); children's outfits cost less. */
  outfitPerExtra: [100, 300],
  /** Each other person, rented or pre-loved. */
  outfitPerExtraRented: [60, 200],
  /** Elopement permit and marriage licence. NPS wedding permits 2025 ($100-300: Cape Hatteras $100-200, Arches $185, Sequoia $150); Minnesota licence $40-125. */
  permits: [100, 500],
  /** Up to 50 guests, a small venue for a few hours. Peerspace micro-wedding bookings ($600-2,700); Tagvenue 2026 ($175-400 an hour). */
  venueSmall: [600, 3500],
  /** Over 50 guests. The Knot 2025 and 2026 Real Weddings Studies (venue avg $12,200 and $12,900). */
  venueLarge: [5000, 16000],
  /** Reception dinner per guest with drinks, tax and service. The Knot 2026 (catering avg $80, $62-123); Zola 2025 (plated $65-85). */
  dinnerPerHead: [85, 175],
  /** Meals per person per day while away. GSA FY2026 meals and incidentals ($68 standard, up to $92); children eat less. */
  mealsPerDay: [35, 70],
  /** Driving, per person. IRS 2025-26 mileage rates ($0.70-0.725 a mile) for a 300-900 mile round trip, shared by a car of 2-5. */
  drivePerPerson: [50, 125],
} as const satisfies Record<string, readonly [number, number]>

/**
 * Round-trip economy fare per person, by distance from the home region's main airport.
 * BTS 2025 average domestic fare $387; Kayak, Trip.com and Cheapflights US to Cancún $296-830;
 * Hopper summer 2025 US to Europe $817, Frommers NY to Paris $897-953 (Oct 2026);
 * Kayak US to Sydney $1,016-1,418; Cheapflights US to Tokyo $1,644.
 */
export const FARE_BANDS: readonly { upToKm: number; fare: readonly [number, number] }[] = [
  { upToKm: 1500, fare: [150, 450] },
  { upToKm: 5000, fare: [300, 650] },
  { upToKm: 9500, fare: [700, 1400] },
  { upToKm: Infinity, fare: [1000, 2000] },
]

/** Round-trip fare per person for a couple living in `home`, or the cost of driving. */
export function farePerPerson(home: RegionId | undefined, place: Place): readonly [number, number] {
  if (!home || travelTo(home, place) === 'drive') return COSTS.drivePerPerson
  const km = flightKm(home, place)
  return FARE_BANDS.find((b) => km <= b.upToKm)!.fare
}

/** A rough, honest range for a board at a place. Trims are ids from TRIMS. */
export function estimate(answers: Answers, place: Place, trims: readonly string[] = []): Estimate {
  const party = partyFrom(answers)
  // Inside their own region we can't tell how far away they live (a couple "in Asia" could be in
  // Tokyo or Singapore), so their own answer decides: if they said they'd fly, price a flight.
  const flyWithinRegion = answers.distance === 'fly' && answers.homeRegion !== undefined && travelTo(answers.homeRegion, place) === 'drive'
  const travel = flyWithinRegion ? 'domestic-flight' : travelTo(answers.homeRegion, place)
  const on = (id: string) => trims.includes(id)
  const nights = Math.max(2, NIGHTS[travel] - (on('fewer-nights') ? 2 : 0))
  const k = place.costIndex
  const extraParty = party.travellers - 2
  const large = party.guests > 50

  const photo = on('shorter-coverage') ? COSTS.photoShort : COSTS.photoFullDay
  const officiant = on('photographer-officiates') ? [0, 0] : COSTS.officiant
  const perExtra = on('rent-outfits') ? COSTS.outfitPerExtraRented : COSTS.outfitPerExtra
  const flowersBase = !party.celebration ? COSTS.flowersElopement : large ? COSTS.flowersLarge : COSTS.flowersSmall
  const flowers = on('diy-flowers') ? [flowersBase[0] * 0.4, flowersBase[1] * 0.5] : flowersBase
  const fare = flyWithinRegion ? FARE_BANDS[1].fare : farePerPerson(answers.homeRegion, place)
  // Permits are set by governments, so they are not scaled by the local price level.
  const venue = !party.celebration ? COSTS.permits : (large ? COSTS.venueLarge : COSTS.venueSmall).map((v) => v * k)

  const lines: CostLine[] = [
    { id: 'photo', label: 'Photographer', low: photo[0] * k, high: photo[1] * k },
    { id: 'officiant', label: 'Officiant', low: officiant[0] * k, high: officiant[1] * k },
    { id: 'outfits', label: 'Outfits and alterations', low: COSTS.coupleOutfits[0] + extraParty * perExtra[0], high: COSTS.coupleOutfits[1] + extraParty * perExtra[1] },
    { id: 'flowers', label: 'Flowers', low: flowers[0] * k, high: flowers[1] * k },
    { id: 'stay', label: `Stay, ${nights} nights`, low: place.lodgingPerNight[0] * nights, high: place.lodgingPerNight[1] * nights },
    { id: 'food', label: 'Food while you are there', low: party.travellers * nights * COSTS.mealsPerDay[0] * k, high: party.travellers * nights * COSTS.mealsPerDay[1] * k },
    { id: 'travel', label: 'Getting there', low: party.travellers * fare[0], high: party.travellers * fare[1] },
    { id: 'venue', label: party.celebration ? 'Venue' : 'Permits and fees', low: venue[0], high: venue[1] },
  ]
  if (party.celebration) {
    lines.push({ id: 'reception', label: `Dinner for ${party.guests}`, low: party.guests * COSTS.dinnerPerHead[0] * k, high: party.guests * COSTS.dinnerPerHead[1] * k })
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
