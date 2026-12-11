import type { Card, CardOp } from '../art/cards'

/** Draws a card onto a canvas with the app's web fonts and returns a PNG blob. Browser only. */

const FAMILIES = { serif: "'Cormorant Garamond', Georgia, serif", sans: "'Work Sans', system-ui, sans-serif" }

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not draw the scene'))
    img.src = src
  })
}

export function wrapLines(text: string, maxWidth: number, measure: (s: string) => number, maxLines = 1): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (measure(next) <= maxWidth || !current) current = next
    else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  const kept = lines.slice(0, maxLines)
  const fit = (line: string, force: boolean) => {
    if (!force && measure(line) <= maxWidth) return line
    let cut = line
    while (cut.length > 1 && measure(`${cut}…`) > maxWidth) cut = cut.slice(0, -1).trimEnd()
    return `${cut}…`
  }
  return kept.map((line, i) => fit(line, i === maxLines - 1 && lines.length > maxLines))
}

async function drawOp(ctx: CanvasRenderingContext2D, op: CardOp) {
  if (op.op === 'rect') {
    ctx.fillStyle = op.fill
    ctx.beginPath()
    ctx.roundRect(op.x, op.y, op.w, op.h, op.radius ?? 0)
    ctx.fill()
    if (op.stroke) {
      ctx.strokeStyle = op.stroke
      ctx.lineWidth = 2
      ctx.stroke()
    }
  } else if (op.op === 'image') {
    // Cover: fill the box, cropping the painting's sides or top as needed.
    const img = await loadImage(op.src)
    const scale = Math.max(op.w / img.naturalWidth, op.h / img.naturalHeight)
    const sw = op.w / scale
    const sh = op.h / scale
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, op.x, op.y, op.w, op.h)
  } else {
    ctx.font = `${op.italic ? 'italic ' : ''}${op.weight ?? 400} ${op.size}px ${FAMILIES[op.family]}`
    ctx.fillStyle = op.color
    ctx.textAlign = op.align ?? 'left'
    ctx.textBaseline = 'top'
    if ('letterSpacing' in ctx) ctx.letterSpacing = op.upper ? '0.08em' : '0px'
    const text = op.upper ? op.text.toUpperCase() : op.text
    const lines = wrapLines(text, op.maxWidth, (s) => ctx.measureText(s).width, op.maxLines ?? 1)
    lines.forEach((line, i) => ctx.fillText(line, op.x, op.y + i * op.size * (op.lineHeight ?? 1.2)))
  }
}

export async function renderCard(card: Card): Promise<Blob> {
  if (document.fonts) {
    await Promise.all([
      document.fonts.load(`600 80px 'Cormorant Garamond'`),
      document.fonts.load(`italic 400 40px 'Cormorant Garamond'`),
      document.fonts.load(`400 30px 'Work Sans'`),
      document.fonts.load(`600 30px 'Work Sans'`),
    ]).catch(() => undefined)
  }
  const canvas = document.createElement('canvas')
  canvas.width = card.width
  canvas.height = card.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser cannot draw images')
  for (const op of card.ops) await drawOp(ctx, op)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not save the image'))), 'image/png'))
}

/** Uses the phone's share sheet when it takes files, otherwise downloads. */
export async function deliverFile(blob: Blob, fileName: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], fileName, { type: blob.type })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch {
      // Cancelled or refused: fall through to a download.
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}
