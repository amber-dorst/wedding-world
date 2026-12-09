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
  it('combines what each of them is wearing with the choices made', () => {
    const look = describeLook({ ...north, outfits: ['dress', 'suit'], tensions: { 'show-or-warm': 'both' } })
    expect(look).toContain('Ivory lace')
    expect(look).toContain('Charcoal or black wool')
    expect(look).toContain('Let the drama come from a veil, cape or coat')
  })

  it('says it once when they wear the same kind of thing', () => {
    const look = describeLook({ ...north, outfits: ['suit', 'suit'] }) ?? ''
    expect(look).toMatch(/^Both of you: Charcoal/)
    expect(look).not.toContain('Ivory lace')
  })

  it('shows both a dress and a suit when they have not said', () => {
    const look = describeLook(north) ?? ''
    expect(look).toContain('Ivory lace')
    expect(look).toContain('Charcoal or black wool')
  })

  it('never assumes a bride or a groom', () => {
    for (const outfits of [['dress', 'dress'], ['suit', 'suit'], ['something-else', 'dress']] as const) {
      expect(describeLook({ ...north, outfits })).not.toMatch(/\b(bride|groom|his|her)\b/i)
    }
  })
})

describe('the veil question', () => {
  const windy: Answers = { placeId: 'neist-point', worldId: 'storm-lighthouse', timing: { planA: { year: 2028, month: 7 } } }
  it('is asked when one of them wears a dress, or when we do not know', () => {
    expect(generateTensions({ ...windy, outfits: ['dress', 'suit'] }, 4).map((t) => t.id)).toContain('veil-or-wind')
    expect(generateTensions(windy, 4).map((t) => t.id)).toContain('veil-or-wind')
  })
  it('is not asked when neither of them wears a dress', () => {
    expect(generateTensions({ ...windy, outfits: ['suit', 'something-else'] }, 4).map((t) => t.id)).not.toContain('veil-or-wind')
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
