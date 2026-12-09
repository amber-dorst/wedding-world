/** Core data model for a couple's board. Pure data: no React, no I/O. */

export type WorldId =
  | 'storm-lighthouse'
  | 'candlelit-cathedral'
  | 'forest-witch'
  | 'desert-moon'
  | 'city-after-dark'
  | 'garden-romance'
  | 'classic-ivory'
  | 'golden-coast'

export interface Swatch {
  name: string
  /** Six-digit hex, e.g. #15191D */
  hex: string
}

export interface World {
  id: WorldId
  name: string
  palette: readonly Swatch[]
  dress: string
  veil: string
  bouquet: string
  setting: string
  details: readonly string[]
  closingLine: string
}

/** A calendar month. month is 1 to 12. */
export interface YearMonth {
  year: number
  month: number
}

export type MotifKind = 'ring' | 'place' | 'song' | 'date' | 'words' | 'how-we-met'

export interface Person {
  name: string
  role: string
  age?: number
}

export interface Answers {
  motif?: { kind: MotifKind; description: string }
  palette?: readonly Swatch[]
  people?: readonly Person[]
  timing?: { planA: YearMonth; planB?: YearMonth }
  worldId?: WorldId
  look?: string
  flowers?: string
  place?: string
  rituals?: readonly string[]
  line?: string
}

/** The tiles on the board strip, in display order. */
export const TILE_IDS = ['colours', 'look', 'flowers', 'place', 'people', 'motif'] as const
export type TileId = (typeof TILE_IDS)[number]

export interface Board {
  worldId?: WorldId
  palette: readonly Swatch[]
  tiles: Record<TileId, boolean>
  filledCount: number
  line?: string
}
