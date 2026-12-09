import { describe, expect, it } from 'vitest'
import { formatClock, localSunTimes, sunTimes, zoneOffsetMinutes } from './sun'

const at = (h: number, m: number) => h * 60 + m

describe('sun', () => {
  it('matches published times for Duluth in mid October (sunrise 7:26 am, sunset 6:22 pm CDT)', () => {
    const t = localSunTimes(46.79, -92.1, 'America/Chicago', 2028, 10, 15)
    expect(Math.abs(t.sunrise! - at(7, 26))).toBeLessThan(8)
    expect(Math.abs(t.sunset! - at(18, 22))).toBeLessThan(8)
  })

  it('matches London on midsummer day (sunrise 4:43 am, sunset 9:21 pm BST)', () => {
    const t = localSunTimes(51.51, -0.13, 'Europe/London', 2028, 6, 21)
    expect(Math.abs(t.sunrise! - at(4, 43))).toBeLessThan(8)
    expect(Math.abs(t.sunset! - at(21, 21))).toBeLessThan(8)
  })

  it('handles the southern hemisphere (Sydney, late December: sunset about 8:05 pm AEDT)', () => {
    const t = localSunTimes(-33.87, 151.21, 'Australia/Sydney', 2028, 12, 21)
    expect(Math.abs(t.sunset! - at(20, 5))).toBeLessThan(10)
  })

  it('returns null in polar night', () => {
    expect(sunTimes(78.2, 15.6, 2028, 12, 21)).toEqual({ sunriseUtc: null, sunsetUtc: null })
  })

  it('knows daylight saving offsets', () => {
    expect(zoneOffsetMinutes('America/Chicago', new Date(Date.UTC(2028, 6, 1)))).toBe(-300)
    expect(zoneOffsetMinutes('America/Chicago', new Date(Date.UTC(2028, 0, 1)))).toBe(-360)
  })

  it('formats clock times', () => {
    expect(formatClock(at(18, 5))).toBe('6:05 pm')
    expect(formatClock(at(0, 30))).toBe('12:30 am')
    expect(formatClock(at(12, 0))).toBe('12:00 pm')
  })
})
