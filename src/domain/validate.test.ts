import { describe, expect, it } from 'vitest'
import { NORTH_SHORE } from '../test/fixtures'
import { sanitizeAnswers } from './validate'

describe('sanitizeAnswers', () => {
  it('keeps a well-formed board exactly', () => {
    expect(sanitizeAnswers(JSON.parse(JSON.stringify(NORTH_SHORE)))).toEqual(NORTH_SHORE)
  })

  it('returns nothing for things that are not boards', () => {
    expect(sanitizeAnswers(null)).toEqual({})
    expect(sanitizeAnswers('board')).toEqual({})
    expect(sanitizeAnswers([1, 2])).toEqual({})
  })

  it('drops unknown ids and bad values field by field', () => {
    const out = sanitizeAnswers({
      worldId: 'nope',
      placeId: 'atlantis',
      landscape: 'cliffs-water',
      palette: [{ name: 'Red', hex: 'red' }, { name: 'Ok', hex: '#abcdef' }, { name: '<b>x</b>', hex: '#123456" onload="x' }],
      timing: { planA: { year: 2028, month: 13 } },
      outfits: ['suit', 'cape', 'dress', 'suit'],
      tensions: { 'show-or-warm': 'maybe', 'veil-or-wind': 'a', 'bad id!': 'b' },
      guests: ['kids', 'aliens', 'kids'],
      budget: { feedback: 'too-high', trims: ['diy-flowers', 7], accepted: { low: 9, high: 1 } },
    })
    expect(out.worldId).toBeUndefined()
    expect(out.placeId).toBeUndefined()
    expect(out.landscape).toBe('cliffs-water')
    expect(out.palette).toEqual([{ name: 'Ok', hex: '#ABCDEF' }])
    expect(out.timing).toBeUndefined()
    expect(out.tensions).toEqual({ 'veil-or-wind': 'a' })
    expect(out.outfits).toEqual(['suit', 'dress'])
    expect(out.guests).toEqual(['kids'])
    expect(out.budget).toEqual({ feedback: 'too-high', trims: ['diy-flowers'] })
  })

  it('caps long text and strips control characters', () => {
    const out = sanitizeAnswers({ line: 'a\u0000b'.padEnd(1000, 'x'), people: [{ name: 'A', role: 'B', age: -3 }] })
    expect(out.line).toHaveLength(280)
    expect(out.line?.startsWith('a b')).toBe(true)
    expect(out.people).toEqual([{ name: 'A', role: 'B' }])
  })
})
