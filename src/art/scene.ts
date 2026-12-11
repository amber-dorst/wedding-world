import { luminance } from '../domain/colour'
import type { LandscapeId, Swatch } from '../domain/types'

/**
 * Flat vector scenes drawn in the couple's palette. Returns SVG markup as a string so the
 * same drawing serves the board screen, share cards and PNG export.
 */

export interface SceneOptions {
  /** Without a landscape, a plain horizon with the sun on it: the world before it has a place. */
  landscape?: LandscapeId
  palette: readonly Swatch[]
  width: number
  height: number
}

interface Tones {
  ground: string
  far: string
  sky: string
  accent: string
  light: string
}

/** Orders a palette from dark to light and assigns each tone a job in the scene. */
export function tonesFrom(palette: readonly Swatch[]): Tones {
  const hexes = palette.length ? palette.map((s) => s.hex) : ['#15191D', '#4D5B64', '#9AA6AD', '#6B1C27', '#F6F5F2']
  // The boldest colour is the accent (flowers, a sun, a chandelier); the rest go dark to light,
  // so water and sky stay in natural tones and a burgundy never floods the scene.
  const accent = hexes.length > 3 ? [...hexes].sort((a, b) => saturation(b) - saturation(a))[0] : undefined
  const rest = [...hexes].filter((h) => h !== accent).sort((a, b) => luminance(a) - luminance(b))
  const pick = (i: number) => rest[Math.min(i, rest.length - 1)]
  return { ground: pick(0), far: pick(1), sky: pick(rest.length > 3 ? 2 : 1), accent: accent ?? pick(2), light: pick(rest.length - 1) }
}

/** HSL saturation, 0 to 1. */
function saturation(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  return max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
}

function esc(value: string): string {
  return value.replace(/[^#0-9a-fA-F]/g, '')
}

function landmark(landscape: LandscapeId | undefined, t: Tones, w: number, h: number): string {
  const horizon = h * 0.62
  const cx = w / 2
  switch (landscape) {
    case undefined:
      return `<circle cx="${w * 0.76}" cy="${horizon}" r="${h * 0.2}" fill="${t.accent}"/>
<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.ground}"/>
<rect y="${horizon}" width="${w}" height="${h * 0.012}" fill="${t.light}"/>`
    case 'cliffs-water':
      return `<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.far}"/>
<path d="M${cx - w * 0.22} ${h} L${cx - w * 0.16} ${horizon - h * 0.04} L${cx + w * 0.1} ${horizon - h * 0.07} L${cx + w * 0.2} ${h} Z" fill="${t.ground}"/>
<rect x="${cx - w * 0.02}" y="${horizon - h * 0.25}" width="${w * 0.04}" height="${h * 0.18}" fill="${t.light}"/>
<rect x="${cx - w * 0.028}" y="${horizon - h * 0.27}" width="${w * 0.056}" height="${h * 0.025}" fill="${t.ground}"/>
<path d="M${cx + w * 0.02} ${horizon - h * 0.255} L${w} ${horizon - h * 0.33} L${w} ${horizon - h * 0.18} Z" fill="${t.light}" opacity=".28"/>`
    case 'woods': {
      const trees = Array.from({ length: 9 }, (_, i) => {
        const x = (w / 8) * i
        const th = h * (0.32 + ((i * 37) % 5) * 0.04)
        const fill = i % 2 ? t.ground : t.far
        return `<path d="M${x} ${horizon - th} L${x + w * 0.09} ${horizon + h * 0.04} L${x - w * 0.09} ${horizon + h * 0.04} Z" fill="${fill}"/>`
      }).join('')
      return `<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.ground}"/>${trees}`
    }
    case 'desert':
      return `<circle cx="${w * 0.72}" cy="${h * 0.26}" r="${w * 0.07}" fill="${t.light}"/>
<path d="M0 ${horizon} Q${w * 0.3} ${horizon - h * 0.1} ${w * 0.6} ${horizon} T${w} ${horizon - h * 0.04} V${h} H0 Z" fill="${t.far}"/>
<path d="M0 ${h * 0.8} Q${w * 0.4} ${h * 0.7} ${w} ${h * 0.82} V${h} H0 Z" fill="${t.ground}"/>`
    case 'city': {
      const blocks = Array.from({ length: 10 }, (_, i) => {
        const bw = w / 10
        const bh = h * (0.18 + ((i * 53) % 7) * 0.045)
        const windows = Array.from({ length: 3 }, (_, j) => `<rect x="${i * bw + bw * 0.3}" y="${horizon - bh + bh * (0.2 + j * 0.25)}" width="${bw * 0.15}" height="${bh * 0.08}" fill="${t.light}" opacity=".8"/>`).join('')
        return `<rect x="${i * bw}" y="${horizon - bh}" width="${bw * 0.92}" height="${bh}" fill="${i % 3 ? t.ground : t.far}"/>${windows}`
      }).join('')
      return `${blocks}<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.ground}"/>`
    }
    case 'garden':
      return `<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.far}"/>
<path d="M${cx - w * 0.16} ${horizon} V${horizon - h * 0.22} A${w * 0.16} ${w * 0.16} 0 0 1 ${cx + w * 0.16} ${horizon - h * 0.22} V${horizon}" fill="none" stroke="${t.ground}" stroke-width="${w * 0.02}"/>
${Array.from({ length: 14 }, (_, i) => `<circle cx="${(w / 13) * i}" cy="${horizon + h * (0.06 + (i % 3) * 0.05)}" r="${w * 0.022}" fill="${i % 2 ? t.accent : t.light}"/>`).join('')}`
    case 'ballroom':
      return `<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.far}"/>
${[0.18, 0.38, 0.62, 0.82].map((x) => `<rect x="${w * x - w * 0.025}" y="${h * 0.2}" width="${w * 0.05}" height="${horizon - h * 0.2}" fill="${t.light}"/>`).join('')}
<circle cx="${cx}" cy="${h * 0.2}" r="${w * 0.05}" fill="${t.accent}"/>
<line x1="${cx}" y1="0" x2="${cx}" y2="${h * 0.15}" stroke="${t.accent}" stroke-width="2"/>`
    case 'beach':
      return `<circle cx="${cx}" cy="${horizon}" r="${w * 0.09}" fill="${t.light}"/>
<rect y="${horizon}" width="${w}" height="${h * 0.12}" fill="${t.far}"/>
<path d="M0 ${horizon + h * 0.12} Q${w * 0.5} ${horizon + h * 0.08} ${w} ${horizon + h * 0.13} V${h} H0 Z" fill="${t.accent}"/>`
    case 'chapel':
      return `<rect y="${horizon}" width="${w}" height="${h - horizon}" fill="${t.ground}"/>
<path d="M${cx - w * 0.16} ${horizon} V${horizon - h * 0.22} L${cx} ${horizon - h * 0.38} L${cx + w * 0.16} ${horizon - h * 0.22} V${horizon} Z" fill="${t.ground}"/>
<path d="M${cx - w * 0.04} ${horizon} V${horizon - h * 0.14} A${w * 0.04} ${w * 0.04} 0 0 1 ${cx + w * 0.04} ${horizon - h * 0.14} V${horizon} Z" fill="${t.light}"/>`
  }
}

export function sceneSvg({ landscape, palette, width, height }: SceneOptions): string {
  const t = tonesFrom(palette)
  const safe = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, esc(v)])) as unknown as Tones
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="${safe.sky}"/>${landmark(landscape, safe, width, height)}</svg>`
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
