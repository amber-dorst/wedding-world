/** Colour maths for palettes and accessible text. Pure functions. */

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Not a six-digit hex colour: ${hex}`)
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16)) as [number, number, number]
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Near-black or near-white, whichever reads better on the background. */
export function textOn(background: string): string {
  return contrast(background, '#15191D') >= contrast(background, '#FFFFFF') ? '#15191D' : '#FFFFFF'
}

/** True when a palette is mostly dark. */
export function isDarkPalette(hexes: readonly string[]): boolean {
  if (hexes.length === 0) return false
  const average = hexes.reduce((sum, h) => sum + luminance(h), 0) / hexes.length
  return average < 0.3
}
