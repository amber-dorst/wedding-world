import type { Answers, TimeOfDay } from './types'
import { partyFrom } from './estimate'
import { getPlace } from './places'
import { localSunTimes } from './sun'

export interface DayItem {
  /** Minutes after local midnight. */
  at: number
  label: string
  /** Marks the sunset or sunrise itself. */
  light?: boolean
}

export interface DayPlan {
  sunrise: number
  sunset: number
  items: DayItem[]
}

/** When the vows happen, worked out from the light. */
function ceremonyTime(timeOfDay: TimeOfDay, sunrise: number, sunset: number): number {
  switch (timeOfDay) {
    case 'morning':
      return roundTo5(sunrise + 120)
    case 'midday':
      return 12 * 60
    case 'golden-hour':
      return roundTo5(sunset - 110)
    case 'after-dark':
      return roundTo5(sunset + 75)
  }
}

function roundTo5(m: number): number {
  return Math.round(m / 5) * 5
}

/**
 * A run of show worked back from the light, mid-month at the chosen place.
 * Returns undefined until there is a place, a month and a time of day.
 */
export function planDay(answers: Answers, day = 15): DayPlan | undefined {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  const month = answers.timing?.planA
  if (!place || !month || !answers.timeOfDay) return undefined
  const { sunrise, sunset } = localSunTimes(place.lat, place.lon, place.timeZone, month.year, month.month, day)
  if (sunrise === null || sunset === null) return undefined

  const party = partyFrom(answers)
  const vows = ceremonyTime(answers.timeOfDay, sunrise, sunset)
  const items: DayItem[] = [
    { at: vows - 150, label: 'Getting ready' },
    { at: vows - 60, label: 'Photographer arrives, details' },
    { at: vows - 30, label: party.travellers > 2 ? 'First look, then everyone else' : 'First look' },
    { at: vows, label: 'Vows' },
    { at: vows + 20, label: 'Sign the license' },
  ]
  if (party.hasKids) items.push({ at: vows + 30, label: 'Family photos while the kids have energy' })
  if (answers.timeOfDay === 'golden-hour' || answers.timeOfDay === 'midday') {
    items.push({ at: sunset - 50, label: 'Portraits, just the two of you' })
  }
  items.push({ at: sunset, label: 'Sunset', light: true })
  items.push({ at: Math.max(sunset, vows) + 75, label: party.celebration ? 'Dinner and dancing' : 'Dinner somewhere cozy' })
  if (answers.timeOfDay === 'morning') items.push({ at: sunrise, label: 'Sunrise', light: true })

  return {
    sunrise,
    sunset,
    items: items
      .map((i) => ({ ...i, at: i.light ? Math.round(i.at) : roundTo5(i.at) }))
      .filter((i) => i.at >= 6 * 60 || i.light)
      .sort((a, b) => a.at - b.at),
  }
}
