import { textOn } from '../domain/colour'
import { buildBoard } from '../domain/board'
import { monthName } from '../domain/months'
import { getPlace } from '../domain/places'
import { FLOWER_STYLES, TIMES_OF_DAY } from '../domain/session'
import { DEFAULT_SHARE, type ShareOptions, shareableAnswers } from '../domain/share'
import { describeLook } from '../domain/tensions'
import type { Answers } from '../domain/types'
import { getWorld } from '../domain/worlds'
import { tonesFrom } from './scene'
import { sceneImage } from './sceneImages'

/**
 * Share cards as a list of drawing operations. Pure, so layout is unit-tested; a thin canvas
 * renderer (src/share/renderCard.ts) turns the list into a PNG with the real web fonts.
 */

export type CardKind = 'story' | 'pin' | 'square' | 'stylist'

export const CARD_SIZES: Record<CardKind, { width: number; height: number; label: string }> = {
  story: { width: 1080, height: 1920, label: 'Story' },
  pin: { width: 1000, height: 1500, label: 'Pin' },
  square: { width: 1080, height: 1080, label: 'Square' },
  stylist: { width: 1080, height: 1350, label: 'For your stylist' },
}

export type CardOp =
  | { op: 'rect'; x: number; y: number; w: number; h: number; fill: string; radius?: number; stroke?: string }
  | { op: 'image'; src: string; x: number; y: number; w: number; h: number }
  | {
      op: 'text'
      text: string
      x: number
      y: number
      size: number
      family: 'serif' | 'sans'
      weight?: number
      italic?: boolean
      color: string
      align?: 'left' | 'center'
      maxWidth: number
      maxLines?: number
      lineHeight?: number
      upper?: boolean
    }

export interface Card {
  kind: CardKind
  width: number
  height: number
  ops: CardOp[]
}

const MUTED_ON = { '#FFFFFF': 'rgba(255,255,255,.78)', '#15191D': 'rgba(21,25,29,.78)' } as Record<string, string>

/** `site` is the app's address, printed at the foot so every card is an invitation. */
export function buildCard(kind: CardKind, source: Answers, options: ShareOptions = DEFAULT_SHARE, site?: string): Card | undefined {
  const foot = site ? `Design yours at ${site}` : 'Wedding Worlds'
  const answers = shareableAnswers(source, options)
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  if (!place || !answers.worldId) return undefined
  const world = getWorld(answers.worldId)
  const board = buildBoard(answers)
  const tones = tonesFrom(board.palette)
  const { width: W, height: H } = CARD_SIZES[kind]
  const landscape = answers.landscape && place.landscapes.includes(answers.landscape) ? answers.landscape : place.landscapes[0]
  const month = answers.timing ? monthName(answers.timing.planA.month) : undefined
  const title = month ? `${place.name}, ${month}` : place.name
  const ops: CardOp[] = []
  const pad = Math.round(W * 0.075)
  const inner = W - pad * 2

  const scene = (y: number, h: number) => ops.push({ op: 'image', src: sceneImage(landscape, board.palette), x: 0, y, w: W, h })
  // Each swatch gets a hairline so a colour that matches the background still reads as a swatch.
  const strip = (y: number, h: number, line: string) => {
    const gap = 8
    const w = (inner - gap * (board.palette.length - 1)) / board.palette.length
    board.palette.forEach((s, i) => ops.push({ op: 'rect', x: pad + i * (w + gap), y, w, h, fill: s.hex, radius: 6, stroke: line }))
  }

  if (kind === 'stylist') {
    const bg = '#F6F5F2'
    const ink = '#15191D'
    ops.push({ op: 'rect', x: 0, y: 0, w: W, h: H, fill: bg })
    ops.push({ op: 'text', text: 'For our stylist', x: pad, y: pad, size: 30, family: 'sans', color: '#4D5B64', maxWidth: inner, upper: true, weight: 500 })
    ops.push({ op: 'text', text: `${world.name}, our way`, x: pad, y: pad + 56, size: 76, family: 'serif', weight: 600, color: ink, maxWidth: inner, maxLines: 2, lineHeight: 1.05 })
    // Swatches with names and hex codes below them (never text on the colour itself).
    const n = board.palette.length
    const gap = 16
    const sw = (inner - gap * (n - 1)) / n
    const top = pad + 250
    board.palette.forEach((s, i) => {
      const x = pad + i * (sw + gap)
      ops.push({ op: 'rect', x, y: top, w: sw, h: 200, fill: s.hex, radius: 16, stroke: '#C9CFD3' })
      ops.push({ op: 'text', text: s.name, x, y: top + 220, size: 24, family: 'sans', weight: 600, color: ink, maxWidth: sw, maxLines: 2, lineHeight: 1.2 })
      ops.push({ op: 'text', text: s.hex, x, y: top + 286, size: 22, family: 'sans', color: '#4D5B64', maxWidth: sw })
    })
    const rows: [string, string | undefined][] = [
      ['The look', describeLook(answers)],
      ['Flowers', [FLOWER_STYLES.find((f) => f.value === answers.flowers)?.label, world.bouquet].filter(Boolean).join('. ')],
      ['Light', [TIMES_OF_DAY.find((t) => t.value === answers.timeOfDay)?.label, `${place.name}, ${place.area}`].filter(Boolean).join(', ')],
    ]
    let y = top + 370
    for (const [label, value] of rows) {
      if (!value) continue
      ops.push({ op: 'text', text: label, x: pad, y, size: 24, family: 'sans', weight: 600, color: '#4D5B64', maxWidth: inner, upper: true })
      ops.push({ op: 'text', text: value, x: pad, y: y + 40, size: 32, family: 'sans', color: ink, maxWidth: inner, maxLines: 3, lineHeight: 1.35 })
      y += 210
    }
    footer(ops, W, H, pad, ink, foot)
    return { kind, width: W, height: H, ops }
  }

  const bg = tones.ground
  const ink = textOn(bg)
  const muted = MUTED_ON[ink]
  const line = ink === '#FFFFFF' ? 'rgba(255,255,255,.35)' : 'rgba(21,25,29,.3)'
  ops.push({ op: 'rect', x: 0, y: 0, w: W, h: H, fill: bg })

  if (kind === 'story') {
    scene(0, Math.round(H * 0.55))
    let y = Math.round(H * 0.55) + 80
    ops.push({ op: 'text', text: `${world.name}, our way`, x: pad, y, size: 30, family: 'sans', color: muted, maxWidth: inner, upper: true, weight: 500 })
    y += 60
    ops.push({ op: 'text', text: title, x: pad, y, size: 104, family: 'serif', weight: 600, color: ink, maxWidth: inner, maxLines: 3, lineHeight: 1.02 })
    y += 250
    strip(y, 56, line)
    if (board.line) ops.push({ op: 'text', text: board.line, x: W / 2, y: y + 120, size: 52, family: 'serif', italic: true, color: ink, align: 'center', maxWidth: inner, maxLines: 2, lineHeight: 1.15 })
  } else if (kind === 'pin') {
    scene(0, Math.round(H * 0.46))
    let y = Math.round(H * 0.46) + 60
    ops.push({ op: 'text', text: `${world.name}, our way`, x: pad, y, size: 26, family: 'sans', color: muted, maxWidth: inner, upper: true, weight: 500 })
    y += 50
    ops.push({ op: 'text', text: title, x: pad, y, size: 80, family: 'serif', weight: 600, color: ink, maxWidth: inner, maxLines: 2, lineHeight: 1.02 })
    y += 190
    strip(y, 44, line)
    const look = describeLook(answers)
    if (look) ops.push({ op: 'text', text: look, x: pad, y: y + 84, size: 30, family: 'sans', color: ink, maxWidth: inner, maxLines: 4, lineHeight: 1.4 })
    if (board.line) ops.push({ op: 'text', text: board.line, x: pad, y: y + 290, size: 44, family: 'serif', italic: true, color: ink, maxWidth: inner, maxLines: 2, lineHeight: 1.15 })
  } else {
    scene(0, Math.round(H * 0.6))
    let y = Math.round(H * 0.6) + 50
    ops.push({ op: 'text', text: title, x: pad, y, size: 76, family: 'serif', weight: 600, color: ink, maxWidth: inner, maxLines: 2, lineHeight: 1.02 })
    y += 180
    strip(y, 40, line)
  }
  footer(ops, W, H, pad, ink, foot)
  return { kind, width: W, height: H, ops }
}

function footer(ops: CardOp[], W: number, H: number, pad: number, ink: string, text: string) {
  ops.push({ op: 'text', text, x: W / 2, y: H - pad * 0.9, size: 24, family: 'sans', weight: 500, color: ink, align: 'center', maxWidth: W - pad * 2, upper: text === 'Wedding Worlds' })
}

export function cardFileName(kind: CardKind, answers: Answers): string {
  const place = answers.placeId ?? 'board'
  return `wedding-worlds-${place}-${kind}.png`
}
