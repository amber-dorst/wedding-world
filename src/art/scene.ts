import { hexToRgb, luminance } from '../domain/colour'
import type { LandscapeId, Swatch } from '../domain/types'

/**
 * Painted scenes in the couple's palette: layered ink-wash hills, mist, paper grain and a
 * landmark for the place. Returns SVG markup as a string so the same drawing serves the
 * board, the live picture, share cards and PNG export. Drawn from a seed, so the same
 * answers always paint the same picture.
 */

export interface SceneOptions {
  /** Without a landscape, a horizon with the sun on it: the world before it has a place. */
  landscape?: LandscapeId
  palette: readonly Swatch[]
  width: number
  height: number
  /** Blossom branches in the top corners, in the accent colour. */
  blossoms?: boolean
}

interface Tones {
  ground: string
  far: string
  sky: string
  accent: string
  light: string
}

const NEUTRAL = ['#15191D', '#4D5B64', '#9AA6AD', '#6B1C27', '#F6F5F2']

/** Orders a palette from dark to light and assigns each tone a job in the scene. */
export function tonesFrom(palette: readonly Swatch[]): Tones {
  const hexes = palette.length ? palette.map((s) => s.hex) : NEUTRAL
  // The boldest colour is the accent (flowers, a lantern, a sun); the rest go dark to light,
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
  const v = value.replace(/[^#0-9a-fA-F]/g, '')
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : '#888888'
}

/** Blends two colours: t = 0 gives a, 1 gives b. */
function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a)
  const [br, bg, bb] = hexToRgb(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0')
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`.toUpperCase()
}

/** A small seeded random, so a scene repaints identically. */
function rng(seed: string): () => number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** A rolling ridge line across the width, as a closed path down to the bottom. */
function ridge(rand: () => number, w: number, h: number, base: number, amp: number, jag = 0.15): string {
  const steps = 28
  const f1 = 1 + rand() * 2
  const f2 = 3 + rand() * 4
  const p1 = rand() * 6
  const p2 = rand() * 6
  const pts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const x = (w / steps) * i
    const u = i / steps
    const y = base - amp * (0.55 * Math.sin(u * Math.PI * f1 + p1) + 0.3 * Math.sin(u * Math.PI * f2 + p2) + jag * (rand() - 0.5) * 2)
    pts.push(`${r1(x)} ${r1(y)}`)
  }
  return `M0 ${h} L${pts.join(' L')} L${w} ${h} Z`
}

/** A layered pine: stacked tiers, slightly uneven. */
function pine(rand: () => number, x: number, baseY: number, height: number, fill: string): string {
  const tiers = 4
  const width = height * 0.36
  let d = ''
  for (let i = 0; i < tiers; i++) {
    const top = baseY - height + (height / tiers) * i * 0.85
    const bottom = top + (height / tiers) * 1.5
    const half = (width / 2) * ((i + 1.3) / tiers)
    const lean = (rand() - 0.5) * half * 0.2
    d += `M${r1(x)} ${r1(top)} L${r1(x + half + lean)} ${r1(bottom)} L${r1(x - half + lean)} ${r1(bottom)} Z `
  }
  return `<path d="${d}" fill="${fill}"/><rect x="${r1(x - height * 0.015)}" y="${r1(baseY - height * 0.1)}" width="${r1(height * 0.03)}" height="${r1(height * 0.12)}" fill="${fill}"/>`
}

/** A cluster of five-petal blossoms along a branch, for corners and garden arbours. */
function blossomBranch(rand: () => number, x: number, y: number, dir: 1 | -1, size: number, ink: string, petal: string, centre: string): string {
  const end = { x: x + dir * size, y: y + size * 0.45 }
  const ctrl = { x: x + dir * size * 0.45, y: y - size * 0.05 }
  let out = `<path d="M${r1(x)} ${r1(y)} Q${r1(ctrl.x)} ${r1(ctrl.y)} ${r1(end.x)} ${r1(end.y)}" fill="none" stroke="${ink}" stroke-width="${r1(size * 0.025)}" stroke-linecap="round"/>`
  for (let i = 0; i < 4; i++) {
    const t = 0.25 + i * 0.2
    const bx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctrl.x + t * t * end.x
    const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * ctrl.y + t * t * end.y
    const tx = bx + dir * size * 0.12 * (rand() + 0.3)
    const ty = by + size * (rand() - 0.2) * 0.3
    out += `<path d="M${r1(bx)} ${r1(by)} L${r1(tx)} ${r1(ty)}" stroke="${ink}" stroke-width="${r1(size * 0.012)}" stroke-linecap="round"/>`
  }
  const blooms = 9
  for (let i = 0; i < blooms; i++) {
    const t = rand()
    const bx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctrl.x + t * t * end.x + (rand() - 0.5) * size * 0.25
    const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * ctrl.y + t * t * end.y + (rand() - 0.5) * size * 0.25
    const r = size * (0.035 + rand() * 0.035)
    const rot = rand() * 72
    let petals = ''
    for (let p = 0; p < 5; p++) petals += `<ellipse cx="0" cy="${r1(-r * 0.6)}" rx="${r1(r * 0.48)}" ry="${r1(r * 0.62)}" transform="rotate(${p * 72 + rot})"/>`
    out += `<g transform="translate(${r1(bx)} ${r1(by)})" fill="${petal}" opacity="${(0.75 + rand() * 0.25).toFixed(2)}">${petals}<circle r="${r1(r * 0.22)}" fill="${centre}"/></g>`
  }
  return out
}

function landmark(landscape: LandscapeId | undefined, t: Tones, rand: () => number, w: number, h: number): { back: string; front: string; horizon: number } {
  const cx = w / 2
  const wash = (k: number) => mix(t.sky, t.ground, k)
  switch (landscape) {
    case 'cliffs-water': {
      const horizon = h * 0.58
      const sea = `<rect y="${r1(horizon)}" width="${w}" height="${r1(h - horizon)}" fill="url(#sea)"/>
${Array.from({ length: 16 }, () => {
  const y = horizon + (h - horizon) * rand()
  const x = w * rand()
  return `<path d="M${r1(x)} ${r1(y)} h${r1(w * (0.05 + rand() * 0.12))}" stroke="${t.light}" stroke-opacity=".18" stroke-width="${r1(h * 0.004)}" stroke-linecap="round"/>`
}).join('')}`
      const cliffX = w * 0.42
      const cliffTop = horizon - h * 0.1
      const cliff = `<path d="M${r1(cliffX)} ${h} L${r1(cliffX + w * 0.04)} ${r1(horizon + h * 0.08)} L${r1(cliffX + w * 0.1)} ${r1(cliffTop + h * 0.03)} L${r1(cliffX + w * 0.2)} ${r1(cliffTop)} L${r1(w * 0.86)} ${r1(cliffTop - h * 0.02)} L${w} ${r1(cliffTop + h * 0.01)} L${w} ${h} Z" fill="${t.ground}" filter="url(#ink)"/>
<path d="M${r1(cliffX + w * 0.1)} ${r1(cliffTop + h * 0.06)} L${r1(cliffX + w * 0.16)} ${r1(h * 0.9)} M${r1(cliffX + w * 0.28)} ${r1(cliffTop + h * 0.04)} L${r1(cliffX + w * 0.3)} ${r1(h * 0.85)}" stroke="${mix(t.ground, t.light, 0.18)}" stroke-width="${r1(w * 0.004)}" opacity=".6"/>`
      const lx = w * 0.7
      const ly = cliffTop - h * 0.015
      const th = h * 0.26
      const tw = w * 0.032
      const tower = `<path d="M${r1(lx - tw)} ${r1(ly)} L${r1(lx - tw * 0.7)} ${r1(ly - th)} L${r1(lx + tw * 0.7)} ${r1(ly - th)} L${r1(lx + tw)} ${r1(ly)} Z" fill="${t.light}"/>
<path d="M${r1(lx - tw * 0.85)} ${r1(ly - th * 0.45)} L${r1(lx + tw * 0.85)} ${r1(ly - th * 0.45)}" stroke="${t.ground}" stroke-opacity=".35" stroke-width="${r1(h * 0.006)}"/>
<rect x="${r1(lx - tw * 1.05)}" y="${r1(ly - th - h * 0.012)}" width="${r1(tw * 2.1)}" height="${r1(h * 0.014)}" fill="${t.ground}"/>
<rect x="${r1(lx - tw * 0.55)}" y="${r1(ly - th - h * 0.05)}" width="${r1(tw * 1.1)}" height="${r1(h * 0.04)}" fill="${mix(t.light, t.accent, 0.15)}"/>
<path d="M${r1(lx - tw * 0.75)} ${r1(ly - th - h * 0.05)} Q${r1(lx)} ${r1(ly - th - h * 0.09)} ${r1(lx + tw * 0.75)} ${r1(ly - th - h * 0.05)} Z" fill="${t.ground}"/>
<path d="M${r1(lx)} ${r1(ly - th - h * 0.03)} L0 ${r1(ly - th - h * 0.14)} L0 ${r1(ly - th + h * 0.07)} Z" fill="${t.light}" opacity=".16"/>
<circle cx="${r1(lx)}" cy="${r1(ly - th - h * 0.03)}" r="${r1(h * 0.05)}" fill="${t.light}" opacity=".25" filter="url(#soft)"/>
<path d="M${r1(lx + tw * 1.4)} ${r1(ly)} v${r1(-h * 0.05)} l${r1(w * 0.04)} ${r1(-h * 0.035)} l${r1(w * 0.04)} ${r1(h * 0.035)} v${r1(h * 0.05)} Z" fill="${mix(t.light, t.far, 0.25)}"/>`
      return { back: sea, front: cliff + tower, horizon }
    }
    case 'woods': {
      const horizon = h * 0.66
      let rows = ''
      const layers = 4
      for (let l = 0; l < layers; l++) {
        const k = l / (layers - 1)
        const fill = mix(wash(0.35), t.ground, k)
        const base = horizon + h * 0.08 * l
        const count = 9 + l * 2
        let trees = ''
        for (let i = 0; i < count; i++) {
          const x = (w / (count - 1)) * i + (rand() - 0.5) * (w / count)
          trees += pine(rand, x, base + h * 0.02 * rand(), h * (0.22 + 0.1 * k + rand() * 0.12), fill)
        }
        rows += `<g filter="url(#ink)">${trees}<rect y="${r1(base)}" width="${w}" height="${r1(h - base)}" fill="${fill}"/></g>`
        if (l < layers - 1) rows += `<rect y="${r1(base - h * 0.06)}" width="${w}" height="${r1(h * 0.1)}" fill="${t.light}" opacity=".14" filter="url(#soft)"/>`
      }
      return { back: '', front: rows, horizon }
    }
    case 'desert': {
      const horizon = h * 0.62
      const moon = `<circle cx="${r1(w * 0.72)}" cy="${r1(h * 0.24)}" r="${r1(w * 0.075)}" fill="${t.light}"/><circle cx="${r1(w * 0.72)}" cy="${r1(h * 0.24)}" r="${r1(w * 0.13)}" fill="${t.light}" opacity=".18" filter="url(#soft)"/>`
      const mesa = `<path d="M${r1(w * 0.05)} ${r1(horizon)} L${r1(w * 0.1)} ${r1(horizon - h * 0.12)} L${r1(w * 0.3)} ${r1(horizon - h * 0.13)} L${r1(w * 0.36)} ${r1(horizon)} Z" fill="${mix(t.far, t.sky, 0.35)}" filter="url(#ink)"/>`
      const dunes = `<path d="${ridge(rand, w, h, horizon + h * 0.02, h * 0.05, 0.05)}" fill="${mix(t.far, t.sky, 0.15)}" filter="url(#ink)"/>
<path d="M0 ${r1(h * 0.8)} Q${r1(w * 0.35)} ${r1(h * 0.68)} ${r1(w * 0.7)} ${r1(h * 0.8)} T${w} ${r1(h * 0.78)} V${h} H0 Z" fill="${mix(t.far, t.ground, 0.4)}" filter="url(#ink)"/>
<path d="M0 ${r1(h * 0.92)} Q${r1(w * 0.5)} ${r1(h * 0.84)} ${w} ${r1(h * 0.94)} V${h} H0 Z" fill="${t.ground}"/>`
      const cx2 = w * 0.18
      const cactus = `<g fill="${t.ground}"><rect x="${r1(cx2)}" y="${r1(h * 0.66)}" width="${r1(w * 0.016)}" height="${r1(h * 0.24)}" rx="${r1(w * 0.008)}"/><path d="M${r1(cx2)} ${r1(h * 0.8)} h${r1(-w * 0.03)} v${r1(-h * 0.08)}" stroke="${t.ground}" stroke-width="${r1(w * 0.012)}" fill="none" stroke-linecap="round"/><path d="M${r1(cx2 + w * 0.016)} ${r1(h * 0.76)} h${r1(w * 0.028)} v${r1(-h * 0.07)}" stroke="${t.ground}" stroke-width="${r1(w * 0.012)}" fill="none" stroke-linecap="round"/></g>`
      return { back: moon, front: mesa + dunes + cactus, horizon }
    }
    case 'city': {
      const horizon = h * 0.68
      let skyline = ''
      for (let layer = 0; layer < 2; layer++) {
        const fill = layer ? t.ground : mix(t.far, t.sky, 0.3)
        const n = layer ? 9 : 12
        let x = -w * 0.02
        while (x < w) {
          const bw = (w / n) * (0.7 + rand() * 0.6)
          const bh = h * (layer ? 0.2 + rand() * 0.3 : 0.25 + rand() * 0.3)
          skyline += `<rect x="${r1(x)}" y="${r1(horizon - bh)}" width="${r1(bw * 0.94)}" height="${r1(bh + h * 0.02)}" fill="${fill}"/>`
          if (layer) {
            for (let j = 0; j < 6; j++) {
              if (rand() < 0.45) skyline += `<rect x="${r1(x + bw * (0.15 + rand() * 0.6))}" y="${r1(horizon - bh + bh * (0.1 + rand() * 0.75))}" width="${r1(bw * 0.1)}" height="${r1(h * 0.018)}" fill="${rand() < 0.2 ? t.accent : t.light}" opacity=".85"/>`
            }
          }
          x += bw
        }
      }
      const water = `<rect y="${r1(horizon)}" width="${w}" height="${r1(h - horizon)}" fill="${mix(t.ground, t.far, 0.25)}"/>
${Array.from({ length: 22 }, () => `<rect x="${r1(w * rand())}" y="${r1(horizon + (h - horizon) * rand())}" width="${r1(w * (0.02 + rand() * 0.05))}" height="${r1(h * 0.004)}" fill="${rand() < 0.2 ? t.accent : t.light}" opacity=".35"/>`).join('')}`
      return { back: '', front: `<g filter="url(#ink)">${skyline}</g>${water}`, horizon }
    }
    case 'garden': {
      const horizon = h * 0.64
      const hedges = `<path d="${ridge(rand, w, h, horizon, h * 0.04, 0.3)}" fill="${mix(t.far, t.ground, 0.35)}" filter="url(#ink)"/>`
      const aw = w * 0.17
      const arch = `<path d="M${r1(cx - aw)} ${r1(h * 0.86)} V${r1(horizon - h * 0.2)} A${r1(aw)} ${r1(aw)} 0 0 1 ${r1(cx + aw)} ${r1(horizon - h * 0.2)} V${r1(h * 0.86)}" fill="none" stroke="${t.ground}" stroke-width="${r1(w * 0.014)}"/>`
      const draped = blossomBranch(rand, cx - aw, horizon - h * 0.2, 1, aw * 1.2, t.ground, t.accent, t.light) + blossomBranch(rand, cx + aw, horizon - h * 0.25, -1, aw * 1.1, t.ground, t.light, t.accent)
      const lawn = `<path d="M0 ${r1(h * 0.82)} Q${r1(w * 0.5)} ${r1(h * 0.76)} ${w} ${r1(h * 0.82)} V${h} H0 Z" fill="${t.ground}" filter="url(#ink)"/>
${Array.from({ length: 26 }, () => `<circle cx="${r1(w * rand())}" cy="${r1(h * (0.84 + rand() * 0.14))}" r="${r1(w * (0.008 + rand() * 0.012))}" fill="${rand() < 0.6 ? t.accent : t.light}" opacity=".9"/>`).join('')}`
      return { back: '', front: hedges + arch + draped + lawn, horizon }
    }
    case 'ballroom': {
      const horizon = h * 0.74
      const wall = `<rect width="${w}" height="${r1(horizon)}" fill="${mix(t.far, t.ground, 0.3)}"/>`
      const windows = [0.2, 0.5, 0.8]
        .map((x) => {
          const ww = w * 0.12
          const x0 = w * x - ww / 2
          return `<path d="M${r1(x0)} ${r1(horizon - h * 0.05)} V${r1(h * 0.3)} A${r1(ww / 2)} ${r1(ww / 2)} 0 0 1 ${r1(x0 + ww)} ${r1(h * 0.3)} V${r1(horizon - h * 0.05)} Z" fill="${mix(t.sky, t.light, 0.35)}" opacity=".85"/><path d="M${r1(w * x)} ${r1(h * 0.22)} V${r1(horizon - h * 0.05)} M${r1(x0)} ${r1(h * 0.45)} H${r1(x0 + ww)}" stroke="${t.ground}" stroke-width="${r1(w * 0.004)}"/>`
        })
        .join('')
      const pillars = [0.05, 0.35, 0.65, 0.95].map((x) => `<rect x="${r1(w * x - w * 0.025)}" y="${r1(h * 0.08)}" width="${r1(w * 0.05)}" height="${r1(horizon - h * 0.08)}" fill="${t.ground}" opacity=".75"/>`).join('')
      const candles = Array.from({ length: 9 }, (_, i) => {
        const a = (i / 8) * Math.PI
        const x = cx + Math.cos(a) * w * 0.1
        const y = h * 0.17 + Math.sin(a) * h * 0.05
        return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(w * 0.006)}" fill="${t.light}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(w * 0.02)}" fill="${t.light}" opacity=".25" filter="url(#soft)"/>`
      }).join('')
      const chandelier = `<path d="M${r1(cx)} 0 V${r1(h * 0.14)}" stroke="${t.ground}" stroke-width="${r1(w * 0.004)}"/><path d="M${r1(cx - w * 0.1)} ${r1(h * 0.17)} Q${r1(cx)} ${r1(h * 0.27)} ${r1(cx + w * 0.1)} ${r1(h * 0.17)}" fill="none" stroke="${t.accent}" stroke-width="${r1(w * 0.006)}"/>${candles}`
      const floor = `<rect y="${r1(horizon)}" width="${w}" height="${r1(h - horizon)}" fill="${t.ground}"/><rect y="${r1(horizon)}" width="${w}" height="${r1(h * 0.12)}" fill="${t.light}" opacity=".08" filter="url(#soft)"/>`
      return { back: '', front: wall + windows + pillars + chandelier + floor, horizon }
    }
    case 'beach': {
      const horizon = h * 0.56
      const sun = `<circle cx="${r1(cx)}" cy="${r1(horizon)}" r="${r1(w * 0.09)}" fill="${mix(t.light, t.accent, 0.25)}"/><circle cx="${r1(cx)}" cy="${r1(horizon)}" r="${r1(w * 0.18)}" fill="${t.light}" opacity=".2" filter="url(#soft)"/>`
      const sea = `<rect y="${r1(horizon)}" width="${w}" height="${r1(h * 0.2)}" fill="url(#sea)"/>
${Array.from({ length: 14 }, () => `<path d="M${r1(w * rand())} ${r1(horizon + h * 0.2 * rand())} h${r1(w * (0.04 + rand() * 0.1))}" stroke="${t.light}" stroke-opacity=".3" stroke-width="${r1(h * 0.004)}" stroke-linecap="round"/>`).join('')}
<path d="M${r1(cx - w * 0.03)} ${r1(horizon + h * 0.01)} h${r1(w * 0.06)} M${r1(cx - w * 0.05)} ${r1(horizon + h * 0.04)} h${r1(w * 0.1)} M${r1(cx - w * 0.02)} ${r1(horizon + h * 0.07)} h${r1(w * 0.04)}" stroke="${t.light}" stroke-width="${r1(h * 0.006)}" stroke-linecap="round" opacity=".6"/>`
      const shore = `<path d="M0 ${r1(horizon + h * 0.2)} Q${r1(w * 0.5)} ${r1(horizon + h * 0.15)} ${w} ${r1(horizon + h * 0.21)} V${h} H0 Z" fill="${mix(t.light, t.far, 0.35)}" filter="url(#ink)"/>
<path d="M0 ${r1(horizon + h * 0.2)} Q${r1(w * 0.5)} ${r1(horizon + h * 0.15)} ${w} ${r1(horizon + h * 0.21)}" stroke="${t.light}" stroke-width="${r1(h * 0.01)}" fill="none" opacity=".8" filter="url(#ink)"/>
<path d="M0 ${r1(h * 0.9)} Q${r1(w * 0.3)} ${r1(h * 0.82)} ${r1(w * 0.55)} ${h} H0 Z" fill="${t.ground}" filter="url(#ink)"/>
${Array.from({ length: 18 }, () => {
  const x = w * 0.3 * rand()
  const y = h * (0.88 + rand() * 0.08)
  return `<path d="M${r1(x)} ${r1(y)} q${r1(w * 0.01)} ${r1(-h * 0.06)} ${r1(w * (rand() - 0.3) * 0.05)} ${r1(-h * (0.08 + rand() * 0.06))}" stroke="${t.ground}" stroke-width="${r1(w * 0.003)}" fill="none"/>`
}).join('')}`
      return { back: sun, front: sea + shore, horizon }
    }
    case 'chapel': {
      const horizon = h * 0.7
      const hill = `<path d="M0 ${r1(horizon)} Q${r1(w * 0.5)} ${r1(horizon - h * 0.08)} ${w} ${r1(horizon)} V${h} H0 Z" fill="${t.ground}" filter="url(#ink)"/>`
      const bw = w * 0.13
      const base = horizon - h * 0.05
      const chapel = `<path d="M${r1(cx - bw)} ${r1(base)} V${r1(base - h * 0.16)} L${r1(cx)} ${r1(base - h * 0.27)} L${r1(cx + bw)} ${r1(base - h * 0.16)} V${r1(base)} Z" fill="${mix(t.ground, t.far, 0.2)}"/>
<path d="M${r1(cx + bw * 0.45)} ${r1(base - h * 0.2)} V${r1(base - h * 0.38)} L${r1(cx + bw * 0.7)} ${r1(base - h * 0.5)} L${r1(cx + bw * 0.95)} ${r1(base - h * 0.38)} V${r1(base - h * 0.17)} Z" fill="${mix(t.ground, t.far, 0.2)}"/>
<path d="M${r1(cx - bw * 0.22)} ${r1(base)} V${r1(base - h * 0.08)} A${r1(bw * 0.22)} ${r1(bw * 0.22)} 0 0 1 ${r1(cx + bw * 0.22)} ${r1(base - h * 0.08)} V${r1(base)} Z" fill="${mix(t.light, t.accent, 0.2)}"/>
<circle cx="${r1(cx)}" cy="${r1(base - h * 0.04)}" r="${r1(w * 0.09)}" fill="${t.light}" opacity=".18" filter="url(#soft)"/>
<circle cx="${r1(cx)}" cy="${r1(base - h * 0.17)}" r="${r1(w * 0.014)}" fill="${t.light}" opacity=".9"/>`
      const trees = pine(rand, cx - bw * 1.7, horizon - h * 0.02, h * 0.32, t.ground) + pine(rand, cx - bw * 2.3, horizon, h * 0.24, t.ground) + pine(rand, cx + bw * 1.9, horizon - h * 0.01, h * 0.28, t.ground)
      return { back: '', front: `<g filter="url(#ink)">${chapel}${trees}</g>${hill}`, horizon }
    }
    case undefined: {
      const horizon = h * 0.62
      const sun = `<circle cx="${r1(w * 0.74)}" cy="${r1(horizon)}" r="${r1(h * 0.2)}" fill="${t.accent}" filter="url(#ink)"/><circle cx="${r1(w * 0.74)}" cy="${r1(horizon)}" r="${r1(h * 0.34)}" fill="${t.accent}" opacity=".18" filter="url(#soft)"/>`
      const ground = `<path d="${ridge(rand, w, h, horizon, h * 0.015, 0.1)}" fill="${t.ground}" filter="url(#ink)"/>`
      return { back: sun, front: ground, horizon }
    }
  }
}

export function sceneSvg({ landscape, palette, width: w, height: h, blossoms = false }: SceneOptions): string {
  const raw = tonesFrom(palette)
  const t = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, esc(v)])) as unknown as Tones
  // The ground is ink: a pastel palette still paints dark land, never pink cliffs.
  for (let i = 0; i < 8 && luminance(t.ground) > 0.05; i++) t.ground = mix(t.ground, '#16181C', 0.3)
  if (luminance(t.far) > 0.35) t.far = mix(t.far, t.ground, 0.25)
  const rand = rng(`${landscape ?? 'horizon'}|${Object.values(t).join('')}|${w}x${h}`)
  const scene = landmark(landscape, t, rand, w, h)
  const horizon = scene.horizon
  const top = mix(t.sky, t.ground, 0.35)
  const glow = mix(t.sky, t.light, 0.45)
  const noise = Math.max(w, h)

  // Distant hills in fading washes: the further away, the closer to the sky.
  const hills = landscape === 'ballroom' || landscape === 'city'
    ? ''
    : [0.12, 0.24]
        .map((k, i) => `<path d="${ridge(rand, w, h, horizon - h * (0.06 - i * 0.03), h * (0.08 - i * 0.02))}" fill="${mix(glow, t.far, 0.35 + k)}" opacity="${(0.55 + i * 0.2).toFixed(2)}" filter="url(#ink)"/>`)
        .join('')
  const clouds = landscape === 'ballroom'
    ? ''
    : Array.from({ length: 5 }, () => `<ellipse cx="${r1(w * rand())}" cy="${r1(h * (0.08 + rand() * 0.3))}" rx="${r1(w * (0.15 + rand() * 0.2))}" ry="${r1(h * (0.03 + rand() * 0.04))}" fill="${rand() < 0.5 ? t.light : top}" opacity="${(0.12 + rand() * 0.18).toFixed(2)}" filter="url(#cloud)"/>`).join('')
  const mist = `<rect y="${r1(horizon - h * 0.05)}" width="${w}" height="${r1(h * 0.1)}" fill="${t.light}" opacity=".16" filter="url(#soft)"/>`
  const corners = blossoms
    ? blossomBranch(rand, -w * 0.02, -h * 0.02, 1, Math.min(w, h) * 0.38, t.ground, t.accent, t.light) + blossomBranch(rand, w * 1.02, -h * 0.03, -1, Math.min(w, h) * 0.3, t.ground, t.accent, t.light)
    : ''

  const defs = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="${(horizon / h).toFixed(2)}" stop-color="${glow}"/><stop offset="1" stop-color="${t.sky}"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(t.far, t.light, 0.25)}"/><stop offset="1" stop-color="${mix(t.far, t.ground, 0.55)}"/></linearGradient>
<radialGradient id="vignette" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="${t.ground}" stop-opacity="0"/><stop offset="1" stop-color="${t.ground}" stop-opacity=".45"/></radialGradient>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${(6 / noise).toFixed(4)} ${(9 / noise).toFixed(4)}" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="${r1(noise * 0.012)}"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r1(noise * 0.02)}"/></filter>
<filter id="cloud" x="-30%" y="-100%" width="160%" height="300%"><feTurbulence type="fractalNoise" baseFrequency="${(4 / noise).toFixed(4)}" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${r1(noise * 0.05)}"/><feGaussianBlur stdDeviation="${r1(noise * 0.01)}"/></filter>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="11" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter>
</defs>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs}<rect width="${w}" height="${h}" fill="${t.sky}"/><rect width="${w}" height="${h}" fill="url(#sky)"/><g transform="translate(${r1(-w * 0.03)} ${r1(-h * 0.02)}) scale(1.06 1.04)">${clouds}${scene.back}${hills}${mist}${scene.front}</g>${corners}<rect width="${w}" height="${h}" fill="url(#vignette)"/><rect width="${w}" height="${h}" filter="url(#paper)"/></svg>`
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
