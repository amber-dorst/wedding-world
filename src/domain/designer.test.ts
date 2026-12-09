import { describe, expect, it } from 'vitest'
import { NORTH_SHORE } from '../test/fixtures'
import { SHORTLIST_SIZE, designedCandidates, designerRequest, shortlistFor, validateDesign } from './designer'

const shortlist = shortlistFor(NORTH_SHORE)
const [a, b, c] = shortlist.map((s) => s.place.id).reverse()

describe('designer contract', () => {
  it('sends a shortlist from our catalogue and the minimum about the couple', () => {
    expect(shortlist).toHaveLength(SHORTLIST_SIZE)
    const req = designerRequest(NORTH_SHORE, shortlist)
    const text = JSON.stringify(req)
    expect(req.shortlist.map((s) => s.id)).toEqual(shortlist.map((s) => s.place.id))
    expect(req.story?.text).toMatch(/Opal/)
    expect(req.month).toBe(10)
    // No names, ages, exact dates, years or money.
    for (const secret of ['Emily', 'Jackson', '2028', 'budget', '6500', 'planB']) expect(text).not.toContain(secret)
  })

  it('keeps only valid picks from the shortlist, each once, at most three', () => {
    const out = validateDesign(
      {
        picks: [
          { placeId: a, why: 'Because <b>storms</b>.' },
          { placeId: 'atlantis', why: 'Not ours' },
          { placeId: a, why: 'Again' },
          { placeId: b, why: '' },
          { placeId: c, why: 'x'.repeat(500) },
          { placeId: shortlist[0].place.id, why: 'Fourth' },
          { placeId: shortlist[1].place.id, why: 'Fifth' },
        ],
      },
      shortlist,
    )
    expect(out?.picks.map((p) => p.placeId)).toEqual([a, c, shortlist[0].place.id])
    expect(out?.picks[0].why).toBe('Because  b storms /b .'.replace(/\s+/g, ' '))
    expect(out?.picks[1].why).toHaveLength(220)
  })

  it('falls back when nothing usable comes back', () => {
    expect(validateDesign(null, shortlist)).toBeUndefined()
    expect(validateDesign({ picks: 'no' }, shortlist)).toBeUndefined()
    expect(validateDesign({ picks: [{ placeId: 'atlantis', why: 'x' }] }, shortlist)).toBeUndefined()
  })

  it('turns picks into full candidates with estimates and the reason', () => {
    const list = designedCandidates(NORTH_SHORE, shortlist, { picks: [{ placeId: a, why: 'For the storms.' }] })
    expect(list).toHaveLength(1)
    expect(list[0].place.id).toBe(a)
    expect(list[0].why).toBe('For the storms.')
    expect(list[0].estimate.low).toBeGreaterThan(0)
  })
})
