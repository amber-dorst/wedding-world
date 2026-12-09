import { describe, expect, it } from 'vitest'
import { PLACES, getPlace, travelTo } from './places'
import { WORLDS } from './worlds'

describe('places', () => {
  it('has unique ids, sane coordinates and cost ranges', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
    for (const p of PLACES) {
      expect(Math.abs(p.lat), p.id).toBeLessThanOrEqual(90)
      expect(Math.abs(p.lon), p.id).toBeLessThanOrEqual(180)
      expect(p.lodgingPerNight[0], p.id).toBeLessThan(p.lodgingPerNight[1])
    }
  })

  it('offers at least three places for every world', () => {
    for (const w of WORLDS) expect(PLACES.filter((p) => p.worlds.includes(w.id)).length, w.id).toBeGreaterThanOrEqual(3)
  })

  it('works out how a couple gets there', () => {
    const splitRock = getPlace('split-rock')!
    expect(travelTo('us-midwest', splitRock)).toBe('drive')
    expect(travelTo('us-west', splitRock)).toBe('domestic-flight')
    expect(travelTo('uk-ireland', splitRock)).toBe('international')
    expect(travelTo(undefined, splitRock)).toBe('drive')
  })
})
