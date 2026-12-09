import { describe, expect, it } from 'vitest'
import type { Answers } from './types'
import { COSTS, FARE_BANDS, estimate, farePerPerson, formatRange, formatThousands, partyFrom } from './estimate'
import { PLACES, getPlace } from './places'

const family: Answers = { guests: ['kids', 'parent'], homeRegion: 'us-midwest' }

describe('partyFrom', () => {
  it('counts the couple, kids and a parent', () => {
    expect(partyFrom(family)).toEqual({ travellers: 5, guests: 5, celebration: false, hasKids: true })
  })

  it('counts a celebration', () => {
    const p = partyFrom({ guests: ['everyone'] })
    expect(p.celebration).toBe(true)
    expect(p.guests).toBe(102)
  })

  it('uses named people when there are more of them', () => {
    expect(partyFrom({ guests: ['parent'], people: [{ name: 'Mom', role: 'Witness' }, { name: 'Sam', role: 'Reads' }] }).travellers).toBe(4)
  })
})

describe('estimate', () => {
  it('prices a flight when a couple in a wide region says they would fly to a place in it', () => {
    const bali = getPlace('uluwatu')
    if (!bali) throw new Error('no uluwatu')
    const driving = estimate({ homeRegion: 'asia', distance: 'drive' }, bali)
    const flying = estimate({ homeRegion: 'asia', distance: 'fly' }, bali)
    expect(driving.travel).toBe('drive')
    expect(flying.travel).toBe('domestic-flight')
    expect(flying.lines.find((l) => l.id === 'travel')!.low).toBeGreaterThan(driving.lines.find((l) => l.id === 'travel')!.low)
  })

  const splitRock = getPlace('split-rock')!

  it('lands near the founder’s own North Shore plan for a family of five', () => {
    const e = estimate(family, splitRock)
    expect(e.travel).toBe('drive')
    expect(e.low).toBeGreaterThan(5000)
    expect(e.low).toBeLessThan(8000)
    expect(e.high).toBeGreaterThan(11000)
    expect(e.high).toBeLessThan(17000)
  })

  it('costs more to fly abroad', () => {
    expect(estimate({ ...family, homeRegion: 'uk-ireland' }, splitRock).low).toBeGreaterThan(estimate(family, splitRock).low)
  })

  it('every trim lowers the estimate', () => {
    const base = estimate(family, splitRock)
    for (const id of ['photographer-officiates', 'shorter-coverage', 'diy-flowers', 'fewer-nights', 'rent-outfits']) {
      expect(estimate(family, splitRock, [id]).high, id).toBeLessThan(base.high)
    }
  })

  it('adds a dinner line for a celebration', () => {
    expect(estimate({ guests: ['friends'] }, splitRock).lines.some((l) => l.id === 'reception')).toBe(true)
    expect(estimate(family, splitRock).lines.some((l) => l.id === 'reception')).toBe(false)
  })

  it('prices a big celebration above a small one, venue and flowers included', () => {
    const line = (a: Answers, id: string) => estimate(a, splitRock).lines.find((l) => l.id === id)!
    const small: Answers = { guests: ['friends'], homeRegion: 'us-midwest' }
    const big: Answers = { guests: ['everyone'], homeRegion: 'us-midwest' }
    expect(line(big, 'venue').low).toBeGreaterThan(line(small, 'venue').high)
    expect(line(big, 'flowers').low).toBeGreaterThan(line(small, 'flowers').low)
    expect(line(small, 'flowers').low).toBeGreaterThan(line(family, 'flowers').high)
  })

  it('keeps elopement permits at the same price wherever the place is', () => {
    const permits = (id: string) => estimate(family, getPlace(id)!).lines.find((l) => l.id === 'venue')!
    expect(permits('new-york')).toEqual(permits('ubud'))
  })

  it('prices flights by distance: Mexico is cheaper than Japan from the Midwest', () => {
    const travel = (id: string) => estimate(family, getPlace(id)!).lines.find((l) => l.id === 'travel')!
    expect(travel('tulum').high).toBeLessThan(travel('kyoto').low)
    expect(farePerPerson('us-midwest', getPlace('kyoto')!)).toEqual(FARE_BANDS[FARE_BANDS.length - 1].fare)
    expect(farePerPerson('us-west', getPlace('split-rock')!)).toEqual([300, 650])
    expect(farePerPerson('us-midwest', splitRock)).toEqual(COSTS.drivePerPerson)
    expect(farePerPerson(undefined, getPlace('kyoto')!)).toEqual(COSTS.drivePerPerson)
  })

  it('has every cost range low to high', () => {
    for (const [id, [low, high]] of Object.entries(COSTS)) expect(low, id).toBeLessThan(high)
    for (const band of FARE_BANDS) expect(band.fare[0]).toBeLessThan(band.fare[1])
  })

  it('gives every place in the catalogue a positive, ordered estimate', () => {
    for (const place of PLACES) {
      for (const homeRegion of ['us-midwest', 'europe', 'asia'] as const) {
        const e = estimate({ ...family, homeRegion }, place)
        expect(e.low, place.id).toBeGreaterThan(0)
        expect(e.low, place.id).toBeLessThan(e.high)
      }
    }
  })
})

describe('formatting', () => {
  it('rounds to the nearest half thousand', () => {
    expect(formatThousands(6740)).toBe('$6.5k')
    expect(formatThousands(13100)).toBe('$13k')
    expect(formatRange(7000, 11200)).toBe('$7k to $11k')
  })
})
