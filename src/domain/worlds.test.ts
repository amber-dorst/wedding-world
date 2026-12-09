import { describe, expect, it } from 'vitest'
import { WORLDS, getWorld } from './worlds'

describe('worlds', () => {
  it('has the eight worlds, each once', () => {
    expect(WORLDS).toHaveLength(8)
    expect(new Set(WORLDS.map((w) => w.id)).size).toBe(8)
  })

  it('gives every world five valid swatches and a closing line', () => {
    for (const world of WORLDS) {
      expect(world.palette, world.id).toHaveLength(5)
      for (const swatch of world.palette) expect(swatch.hex, `${world.id} ${swatch.name}`).toMatch(/^#[0-9A-F]{6}$/)
      expect(world.closingLine.length, world.id).toBeGreaterThan(0)
    }
  })

  it('throws on an unknown world', () => {
    // @ts-expect-error: testing a bad id from outside the type system (e.g. a stale share link)
    expect(() => getWorld('moon-base')).toThrow('Unknown world')
  })
})
