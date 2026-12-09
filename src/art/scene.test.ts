import { describe, expect, it } from 'vitest'
import { LANDSCAPES } from '../domain/session'
import { getWorld } from '../domain/worlds'
import { sceneSvg, svgDataUrl, tonesFrom } from './scene'

describe('scene', () => {
  const palette = getWorld('storm-lighthouse').palette

  it('assigns the darkest colour to the ground and the lightest to the light', () => {
    const t = tonesFrom(palette)
    expect(t.ground).toBe('#15191D')
    expect(t.light).toBe('#F6F5F2')
  })

  it('keeps the boldest colour for accents, not for water or sky', () => {
    const t = tonesFrom(palette)
    expect(t.accent).toBe('#6B1C27')
    expect([t.far, t.sky]).not.toContain('#6B1C27')
  })

  it('draws every landscape as valid-looking SVG at the requested size', () => {
    for (const { value } of LANDSCAPES) {
      const svg = sceneSvg({ landscape: value, palette, width: 1080, height: 1080 })
      expect(svg.startsWith('<svg'), value).toBe(true)
      expect(svg, value).toContain('viewBox="0 0 1080 1080"')
      expect(svg, value).not.toContain('NaN')
    }
  })

  it('falls back to a neutral palette', () => {
    expect(sceneSvg({ landscape: 'woods', palette: [], width: 10, height: 10 })).toContain('#15191D')
  })

  it('never lets a colour value inject markup', () => {
    const svg = sceneSvg({ landscape: 'beach', palette: [{ name: 'x', hex: '#000"/><script>' }], width: 10, height: 10 })
    expect(svg).not.toContain('<script>')
  })

  it('makes a data URL', () => {
    expect(svgDataUrl('<svg/>')).toBe('data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E')
  })
})
