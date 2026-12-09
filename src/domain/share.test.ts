import { describe, expect, it } from 'vitest'
import { NORTH_SHORE } from '../test/fixtures'
import { decodeShare, encodeShare, shareableAnswers, shareUrl } from './share'

describe('sharing a board', () => {
  it('round-trips through a link', () => {
    const code = encodeShare(NORTH_SHORE)
    expect(code).toMatch(/^1[A-Za-z0-9_-]+$/)
    expect(decodeShare(code)).toEqual(shareableAnswers(NORTH_SHORE))
  })

  it('leaves the story, home, budget, names and month out by default', () => {
    const shared = shareableAnswers(NORTH_SHORE)
    expect(shared.motif).toBeUndefined()
    expect(shared.words).toBeUndefined()
    expect(shared.homeRegion).toBeUndefined()
    expect(shared.budget).toBeUndefined()
    expect(shared.timing).toBeUndefined()
    expect(shared.people?.map((p) => p.name)).toEqual(['', ''])
    expect(shared.people?.map((p) => p.role)).toEqual(['Carries the rings', 'Stands with James'])
  })

  it('adds names and the month only when the couple says so, never plan B', () => {
    const shared = shareableAnswers(NORTH_SHORE, { names: true, date: true })
    expect(shared.people?.[0].name).toBe('Emily')
    expect(shared.timing).toEqual({ planA: { year: 2028, month: 10 } })
  })

  it('keeps non-English text intact', () => {
    const code = encodeShare({ ...NORTH_SHORE, line: 'Für immer, mo chroí' })
    expect(decodeShare(code)?.line).toBe('Für immer, mo chroí')
  })

  it('rejects damaged, foreign and empty links', () => {
    expect(decodeShare('')).toBeUndefined()
    expect(decodeShare('2abc')).toBeUndefined()
    expect(decodeShare('1!!!')).toBeUndefined()
    expect(decodeShare(encodeShare({ line: 'no place' }))).toBeUndefined()
    expect(decodeShare('1' + 'A'.repeat(9000))).toBeUndefined()
  })

  it('builds a hash link', () => {
    expect(shareUrl('https://x.test', '/', NORTH_SHORE)).toMatch(/^https:\/\/x\.test\/#\/b\/1/)
  })
})
