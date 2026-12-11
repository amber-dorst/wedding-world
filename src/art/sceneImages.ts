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
  city: ['garden-romance', 'storm-lighthouse'],
  garden: ['golden-coast', 'forest-witch'],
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

/** The painting for a place in the couple's colours. Without a place: the sun on the horizon. */
export function sceneImage(landscape: LandscapeId | undefined, palette: readonly Swatch[]): string {
  const key: SceneKey = landscape ?? 'horizon'
  const [a, b] = PAINTED_IN[key]
  const variant = paletteDistance(palette, getWorld(b).palette) < paletteDistance(palette, getWorld(a).palette) ? 'b' : 'a'
  return files[`./scenes/${key}-${variant}.webp`]
}

/** Where each painting's subject sits across its width, so a tall crop keeps it in view. */
export function sceneFocus(landscape: LandscapeId | undefined): string {
  const x: Partial<Record<SceneKey, number>> = { 'cliffs-water': 64, desert: 40, horizon: 62, garden: 42, chapel: 50 }
  return `${x[landscape ?? 'horizon'] ?? 50}% 50%`
}

/** Every painting, for preloading. */
export const ALL_SCENES: readonly string[] = Object.values(files)
