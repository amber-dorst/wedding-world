import { describe, expect, it } from 'vitest'
import type { RegionId, WorldId } from './types'
import { PLACES, REGION_HUB, distanceKm, getPlace, travelTo } from './places'
import { REGIONS } from './session'
import { WORLDS } from './worlds'

/** World and region pairs with no real place to offer (no desert in the UK, for example). */
const NO_FIT: readonly `${WorldId}/${RegionId}`[] = ['desert-moon/us-northeast', 'desert-moon/uk-ireland', 'storm-lighthouse/asia']

/** Pairs where we found only one real place that takes weddings. */
const SPARSE: readonly `${WorldId}/${RegionId}`[] = ['desert-moon/canada', 'storm-lighthouse/mexico-caribbean', 'candlelit-cathedral/asia']

describe('places', () => {
  it('has unique ids, sane coordinates and cost ranges', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
    for (const p of PLACES) {
      expect(Math.abs(p.lat), p.id).toBeLessThanOrEqual(90)
      expect(Math.abs(p.lon), p.id).toBeLessThanOrEqual(180)
      expect(Math.round(p.lat * 100) / 100, `${p.id} lat to two decimals`).toBe(p.lat)
      expect(Math.round(p.lon * 100) / 100, `${p.id} lon to two decimals`).toBe(p.lon)
      expect(p.lodgingPerNight[0], p.id).toBeGreaterThanOrEqual(50)
      expect(p.lodgingPerNight[0], p.id).toBeLessThan(p.lodgingPerNight[1])
      expect(p.costIndex, p.id).toBeGreaterThanOrEqual(0.4)
      expect(p.costIndex, p.id).toBeLessThanOrEqual(1.6)
      expect(p.worlds.length, p.id).toBeGreaterThan(0)
      expect(p.landscapes.length, p.id).toBeGreaterThan(0)
      expect(p.note.trim().length, p.id).toBeGreaterThan(0)
    }
  })

  it('uses real IANA time zones', () => {
    for (const p of PLACES) expect(() => new Intl.DateTimeFormat('en-US', { timeZone: p.timeZone }), p.id).not.toThrow()
  })

  it('keeps every place in a region the session offers', () => {
    const offered = new Set(REGIONS.map((r) => r.value))
    for (const p of PLACES) expect(offered.has(p.region), p.id).toBe(true)
  })

  it('offers at least two places for every world in every region where it makes sense', () => {
    for (const w of WORLDS) {
      for (const r of REGIONS) {
        const key = `${w.id}/${r.value}` as const
        if (NO_FIT.includes(key)) continue
        const count = PLACES.filter((p) => p.region === r.value && p.worlds.includes(w.id)).length
        expect(count, key).toBeGreaterThanOrEqual(SPARSE.includes(key) ? 1 : 2)
      }
    }
  })

  it('offers at least six places for every world', () => {
    for (const w of WORLDS) expect(PLACES.filter((p) => p.worlds.includes(w.id)).length, w.id).toBeGreaterThanOrEqual(6)
  })

  it('writes copy for every couple, never for one role', () => {
    for (const p of PLACES) {
      const text = [p.name, p.area, p.note, p.kidNote ?? ''].join(' ')
      expect(text, p.id).not.toMatch(/\b(brides?|grooms?|bridal|groomsm[ae]n|bridesmaids?)\b/i)
    }
  })

  it('works out how a couple gets there', () => {
    const splitRock = getPlace('split-rock')!
    expect(travelTo('us-midwest', splitRock)).toBe('drive')
    expect(travelTo('us-west', splitRock)).toBe('domestic-flight')
    expect(travelTo('uk-ireland', splitRock)).toBe('international')
    expect(travelTo('mexico-caribbean', splitRock)).toBe('international')
    expect(travelTo('asia', splitRock)).toBe('international')
    expect(travelTo(undefined, splitRock)).toBe('drive')
    expect(travelTo('asia', getPlace('kyoto')!)).toBe('drive')
  })

  it('has a hub for every region and measures distance in kilometres', () => {
    expect(REGIONS.map((r) => r.value).sort()).toEqual(Object.keys(REGION_HUB).sort())
    // New York to London is about 5,570 km.
    expect(distanceKm(REGION_HUB['us-northeast'], REGION_HUB['uk-ireland'])).toBeGreaterThan(5500)
    expect(distanceKm(REGION_HUB['us-northeast'], REGION_HUB['uk-ireland'])).toBeLessThan(5650)
  })
})
