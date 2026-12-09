import { describe, expect, it } from 'vitest'
import { contrast, hexToRgb, isDarkPalette, textOn } from './colour'
import { WORLDS } from './worlds'

describe('colour', () => {
  it('parses hex', () => {
    expect(hexToRgb('#15191D')).toEqual([21, 25, 29])
    expect(() => hexToRgb('#123')).toThrow()
  })

  it('computes WCAG contrast', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
    expect(contrast('#4D5B64', '#F6F5F2')).toBeGreaterThan(4.5)
  })

  it('picks the more readable of dark or white text on every world swatch', () => {
    for (const s of WORLDS.flatMap((w) => w.palette)) {
      const other = textOn(s.hex) === '#FFFFFF' ? '#15191D' : '#FFFFFF'
      expect(contrast(s.hex, textOn(s.hex)), s.name).toBeGreaterThanOrEqual(contrast(s.hex, other))
    }
  })

  it('tells dark palettes from light ones', () => {
    expect(isDarkPalette(['#15191D', '#4D5B64', '#6B1C27'])).toBe(true)
    expect(isDarkPalette(['#F4E1E1', '#FBF7EF', '#A7B59A'])).toBe(false)
    expect(isDarkPalette([])).toBe(false)
  })
})
