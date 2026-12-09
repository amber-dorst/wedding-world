/**
 * Sunrise and sunset from latitude, longitude and date, using NOAA's general solar position
 * formulas. Accurate to a few minutes, which is plenty for planning photos around the light.
 */

const rad = Math.PI / 180

export interface SunTimes {
  /** Minutes after midnight UTC on the given date. Null in polar day or night. */
  sunriseUtc: number | null
  sunsetUtc: number | null
}

function dayOfYear(year: number, month: number, day: number): number {
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000) + 1
}

export function sunTimes(lat: number, lon: number, year: number, month: number, day: number): SunTimes {
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear(year, month, day) - 1)
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma))
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma)
  const cosHa = Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)
  if (cosHa < -1 || cosHa > 1) return { sunriseUtc: null, sunsetUtc: null }
  const ha = Math.acos(cosHa) / rad
  return { sunriseUtc: 720 - 4 * (lon + ha) - eqTime, sunsetUtc: 720 - 4 * (lon - ha) - eqTime }
}

/** The offset of a time zone from UTC, in minutes, at a given moment. */
export function zoneOffsetMinutes(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(at)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
  return Math.round((asUtc - at.getTime()) / 60_000)
}

/** Local sunrise and sunset, in minutes after local midnight. */
export function localSunTimes(lat: number, lon: number, timeZone: string, year: number, month: number, day: number) {
  const utc = sunTimes(lat, lon, year, month, day)
  const offset = zoneOffsetMinutes(timeZone, new Date(Date.UTC(year, month - 1, day, 12)))
  const toLocal = (m: number | null) => (m === null ? null : (((m + offset) % 1440) + 1440) % 1440)
  return { sunrise: toLocal(utc.sunriseUtc), sunset: toLocal(utc.sunsetUtc) }
}

/** "6:12 pm" */
export function formatClock(minutes: number): string {
  const m = Math.round(minutes)
  const h24 = Math.floor(m / 60) % 24
  const mm = String(m % 60).padStart(2, '0')
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${mm} ${h24 < 12 ? 'am' : 'pm'}`
}
