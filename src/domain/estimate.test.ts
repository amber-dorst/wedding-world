import { describe, expect, it } from 'vitest'
import type { Answers } from './types'
import { estimate, formatRange, formatThousands, partyFrom } from './estimate'
import { getPlace } from './places'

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
})

describe('formatting', () => {
  it('rounds to the nearest half thousand', () => {
    expect(formatThousands(6740)).toBe('$6.5k')
    expect(formatThousands(13100)).toBe('$13k')
    expect(formatRange(7000, 11200)).toBe('$7k to $11k')
  })
})
