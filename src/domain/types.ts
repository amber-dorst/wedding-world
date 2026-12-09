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
  /** One line per outfit, so every couple sees themselves: what a dress, a suit, or something else looks like in this world. */
  looks: Readonly<Record<OutfitId, string>>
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

export type GuestGroup = 'just-us' | 'kids' | 'parent' | 'friends' | 'everyone'

export interface Person {
  name: string
  role: string
  age?: number
}

export type DateCertainty = 'exact' | 'month' | 'depends'

export type RegionId =
  | 'us-midwest'
  | 'us-northeast'
  | 'us-south'
  | 'us-west'
  | 'canada'
  | 'mexico-caribbean'
  | 'uk-ireland'
  | 'europe'
  | 'asia'
  | 'australia-nz'

export type Distance = 'close' | 'drive' | 'fly'

export type LandscapeId = 'cliffs-water' | 'woods' | 'desert' | 'city' | 'garden' | 'ballroom' | 'beach' | 'chapel'

/** What one person in the couple is wearing. */
export type OutfitId = 'dress' | 'suit' | 'something-else'

export type FlowerStyleId = 'dark' | 'wild' | 'lush' | 'white' | 'architectural'

export type TimeOfDay = 'morning' | 'midday' | 'golden-hour' | 'after-dark'

/** For a this-or-that pair: option a, option b, or the resolution that keeps both. */
export type TensionChoice = 'a' | 'b' | 'both'

export type BudgetFeedback = 'too-high' | 'about-right' | 'more'

export interface BudgetAnswer {
  feedback: BudgetFeedback
  /** Ids of the trims the couple switched on (see estimate.ts). */
  trims: readonly string[]
  /** The range the couple accepted, in whole US dollars. */
  accepted?: { low: number; high: number }
}

export interface Answers {
  motif?: { kind: MotifKind; description: string }
  words?: readonly string[]
  palette?: readonly Swatch[]
  guests?: readonly GuestGroup[]
  people?: readonly Person[]
  dateCertainty?: DateCertainty
  timing?: { planA: YearMonth; planB?: YearMonth }
  homeRegion?: RegionId
  distance?: Distance
  landscape?: LandscapeId
  worldId?: WorldId
  placeId?: string
  /** What each of the two of them is wearing, in the order they answered. Up to two. */
  outfits?: readonly OutfitId[]
  tensions?: Readonly<Record<string, TensionChoice>>
  flowers?: FlowerStyleId
  rituals?: readonly string[]
  line?: string
  timeOfDay?: TimeOfDay
  budget?: BudgetAnswer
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
