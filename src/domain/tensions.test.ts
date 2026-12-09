import { describe, expect, it } from 'vitest'
import type { Answers } from './types'
import { describeLook, generateTensions } from './tensions'
import { suggestRituals } from './rituals'

const north: Answers = { guests: ['kids', 'parent'], timing: { planA: { year: 2028, month: 10 } }, placeId: 'split-rock', worldId: 'storm-lighthouse' }

describe('generateTensions', () => {
  it('asks about warmth on a cold, outdoor October wedding', () => {
    expect(generateTensions(north).map((t) => t.id)).toEqual(['show-or-warm', 'black-or-white'])
  })

  it('does not ask about warmth in summer', () => {
    const summer = { ...north, timing: { planA: { year: 2028, month: 7 } } }
    expect(generateTensions(summer).map((t) => t.id)).not.toContain('show-or-warm')
  })

  it('flips the seasons in the southern hemisphere', () => {
    const byron: Answers = { placeId: 'byron-bay', worldId: 'golden-coast', timing: { planA: { year: 2028, month: 7 } } }
    expect(generateTensions(byron).map((t) => t.id)).toContain('show-or-warm')
  })

  it('never asks about warmth in the tropics', () => {
    const bali: Answers = { placeId: 'uluwatu', worldId: 'golden-coast', timing: { planA: { year: 2028, month: 7 } } }
    const tulum: Answers = { placeId: 'tulum', worldId: 'golden-coast', timing: { planA: { year: 2028, month: 1 } } }
    expect(generateTensions(bali).map((t) => t.id)).not.toContain('show-or-warm')
    expect(generateTensions(tulum).map((t) => t.id)).not.toContain('show-or-warm')
  })

  it('always has a fallback pair', () => {
    expect(generateTensions({})).toHaveLength(1)
  })
})

describe('describeLook', () => {
  it('combines the world dress with the choices made', () => {
    const look = describeLook({ ...north, tensions: { 'show-or-warm': 'both' } })
    expect(look).toContain('Ivory lace')
    expect(look).toContain('Let the drama come from the veil')
  })
})

describe('suggestRituals', () => {
  it('suggests shore stones and promises to the kids for a family lake wedding', () => {
    const ids = suggestRituals(north).map((r) => r.id)
    expect(ids.slice(0, 2)).toEqual(['shore-stones', 'kids-promises'])
    expect(suggestRituals(north)[0].detail).toMatch(/^5 stones/)
  })

  it('always offers at least three', () => {
    expect(suggestRituals({}).length).toBeGreaterThanOrEqual(3)
  })
})
