import { describe, expect, it } from 'vitest'
import { contrast } from '../domain/colour'
import { NORTH_SHORE } from '../test/fixtures'
import { CARD_SIZES, type CardKind, buildCard, cardFileName } from './cards'

const KINDS: CardKind[] = ['story', 'pin', 'square', 'stylist']
const texts = (kind: CardKind, opts = { names: false, date: false }) =>
  (buildCard(kind, NORTH_SHORE, opts)?.ops ?? []).flatMap((o) => (o.op === 'text' ? [o.text] : []))

describe('share cards', () => {
  it('come in the four sizes', () => {
    expect(CARD_SIZES.story).toMatchObject({ width: 1080, height: 1920 })
    expect(CARD_SIZES.pin).toMatchObject({ width: 1000, height: 1500 })
    expect(CARD_SIZES.square).toMatchObject({ width: 1080, height: 1080 })
    for (const kind of KINDS) {
      const card = buildCard(kind, NORTH_SHORE)!
      expect(card.width).toBe(CARD_SIZES[kind].width)
      for (const op of card.ops) {
        expect(op.x).toBeGreaterThanOrEqual(0)
        expect(op.y).toBeLessThan(card.height)
      }
    }
  })

  it('leave the month off unless the couple includes it', () => {
    expect(texts('story')).toContain('Split Rock Lighthouse')
    expect(texts('story', { names: false, date: true })).toContain('Split Rock Lighthouse, October')
  })

  it('never carry the story or budget', () => {
    const all = KINDS.flatMap((k) => texts(k)).join(' ')
    expect(all).not.toMatch(/Opal|\$|6\.5k/)
  })

  it('give the stylist every colour with its code', () => {
    const t = texts('stylist')
    for (const s of NORTH_SHORE.palette!) {
      expect(t).toContain(s.name)
      expect(t).toContain(s.hex)
    }
    expect(t.join(' ')).toMatch(/Let the drama come from a veil, cape or coat/)
  })

  it('keep body text readable on the card background', () => {
    for (const kind of KINDS) {
      const card = buildCard(kind, NORTH_SHORE)!
      const bg = card.ops[0]
      if (bg.op !== 'rect') throw new Error('first op should be the background')
      for (const op of card.ops) {
        if (op.op === 'text' && op.color.startsWith('#') && op.y > card.height * 0.6) {
          expect(contrast(op.color, bg.fill)).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it('end with an invitation to the app', () => {
    expect(texts('square').at(-1)).toBe('Wedding Worlds')
    const card = buildCard('square', NORTH_SHORE, undefined, 'weddingworlds.app')!
    const last = card.ops.at(-1)!
    expect(last.op === 'text' && last.text).toBe('Design yours at weddingworlds.app')
  })

  it('need a place', () => {
    expect(buildCard('story', { worldId: 'storm-lighthouse' })).toBeUndefined()
    expect(cardFileName('pin', NORTH_SHORE)).toBe('wedding-worlds-split-rock-pin.png')
  })
})
