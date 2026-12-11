import { hexToRgb } from '../domain/colour'
import type { LandscapeId, Swatch, WorldId } from '../domain/types'
import { getWorld } from '../domain/worlds'

/**
 * Painted scenes: two paintings for each kind of place, each painted in one world's colours.
 * A couple gets whichever of the two sits closer to their own palette.
 */

const files = import.meta.glob<string>('./scenes/*.webp', { eager: true, query: '?url', import: 'default' })

type SceneKey = LandscapeId | 'horizon'

/** The world whose colours each painting was made in: [first, second]. */
const PAINTED_IN: Readonly<Record<SceneKey, readonly [WorldId, WorldId]>> = {
  'cliffs-water': ['storm-lighthouse', 'garden-romance'],
  woods: ['forest-witch', 'golden-coast'],
  desert: ['desert-moon', 'candlelit-cathedral'],
  city: ['city-after-dark', 'garden-romance'],
  garden: ['forest-witch', 'garden-romance'],
  ballroom: ['candlelit-cathedral', 'desert-moon'],
  beach: ['storm-lighthouse', 'garden-romance'],
  chapel: ['forest-witch', 'golden-coast'],
  horizon: ['desert-moon', 'candlelit-cathedral'],
}

/** How far a palette sits from another: for each of ours, the nearest of theirs, averaged. */
export function paletteDistance(ours: readonly Swatch[], theirs: readonly Swatch[]): number {
  if (!ours.length || !theirs.length) return 0
  const total = ours.reduce((sum, s) => {
    const [r, g, b] = hexToRgb(s.hex)
    return (
      sum +
      Math.min(
        ...theirs.map((t) => {
          const [r2, g2, b2] = hexToRgb(t.hex)
          return Math.hypot(r - r2, g - g2, b - b2)
        }),
      )
    )
  }, 0)
  return total / ours.length
}

function variantFor(key: SceneKey, palette: readonly Swatch[]): 'a' | 'b' {
  const [a, b] = PAINTED_IN[key]
  return paletteDistance(palette, getWorld(b).palette) < paletteDistance(palette, getWorld(a).palette) ? 'b' : 'a'
}

/** The painting for a place in the couple's colours. Without a place: the sun on the horizon. */
export function sceneImage(landscape: LandscapeId | undefined, palette: readonly Swatch[]): string {
  const key: SceneKey = landscape ?? 'horizon'
  return files[`./scenes/${key}-${variantFor(key, palette)}.webp`]
}

/** Where each painting's subject sits across its width (percent), so a tall crop keeps it in view. */
const FOCUS: Readonly<Record<string, number>> = {
  'cliffs-water-a': 66,
  'cliffs-water-b': 64,
  'desert-a': 55,
  'desert-b': 40,
  'city-a': 58,
  'garden-a': 42,
  'garden-b': 62,
  'woods-a': 50,
  'chapel-a': 50,
  'horizon-a': 62,
  'horizon-b': 62,
}

export function sceneFocus(landscape: LandscapeId | undefined, palette: readonly Swatch[]): string {
  const key: SceneKey = landscape ?? 'horizon'
  return `${FOCUS[`${key}-${variantFor(key, palette)}`] ?? 50}% 50%`
}

/** Every painting, for preloading. */
export const ALL_SCENES: readonly string[] = Object.values(files)
