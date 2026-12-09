import type { Answers, Board, TileId } from './types'
import { TILE_IDS } from './types'
import { getWorld } from './worlds'

const isFilled: Record<TileId, (a: Answers) => boolean> = {
  colours: (a) => (a.palette?.length ?? 0) > 0,
  look: (a) => (a.outfits?.length ?? 0) > 0 || Object.keys(a.tensions ?? {}).length > 0,
  flowers: (a) => Boolean(a.flowers),
  place: (a) => Boolean(a.placeId),
  people: (a) => (a.guests?.length ?? 0) > 0,
  motif: (a) => Boolean(a.motif?.description.trim()),
}

/**
 * Builds the board from whatever the couple has answered so far.
 * Their own palette wins; until they have one, the chosen world's palette shows.
 */
export function buildBoard(answers: Answers): Board {
  const world = answers.worldId ? getWorld(answers.worldId) : undefined
  const tiles = Object.fromEntries(TILE_IDS.map((id) => [id, isFilled[id](answers)])) as Record<TileId, boolean>
  return {
    worldId: answers.worldId,
    palette: answers.palette?.length ? answers.palette : (world?.palette ?? []),
    tiles,
    filledCount: TILE_IDS.filter((id) => tiles[id]).length,
    line: answers.line?.trim() || world?.closingLine,
  }
}
