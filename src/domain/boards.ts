import type { Answers } from './types'
import { getPlace } from './places'
import { sanitizeAnswers } from './validate'
import { getWorld } from './worlds'

/** A board the couple has kept, on this device or in their account. */
export interface SavedBoard {
  id: string
  answers: Answers
  /** The planning canvas (slice 7). Stored as-is and validated by its own module. */
  plan?: unknown
  createdAt: string
  updatedAt: string
}

export interface BoardSummary {
  id: string
  title: string
  updatedAt: string
}

const ID = /^[A-Za-z0-9-]{1,64}$/
const ISO = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/

export function boardTitle(answers: Answers): string {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  if (place) return place.name
  if (answers.worldId) return getWorld(answers.worldId).name
  return 'A board in progress'
}

export function summarize(board: SavedBoard): BoardSummary {
  return { id: board.id, title: boardTitle(board.answers), updatedAt: board.updatedAt }
}

export function reviveSavedBoard(raw: unknown): SavedBoard | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const v = raw as Record<string, unknown>
  if (typeof v.id !== 'string' || !ID.test(v.id)) return undefined
  const createdAt = typeof v.createdAt === 'string' && ISO.test(v.createdAt) ? v.createdAt : new Date(0).toISOString()
  const updatedAt = typeof v.updatedAt === 'string' && ISO.test(v.updatedAt) ? v.updatedAt : createdAt
  const board: SavedBoard = { id: v.id, answers: sanitizeAnswers(v.answers), createdAt, updatedAt }
  if (v.plan !== undefined) board.plan = v.plan
  return board
}

/** Newest first. */
export function sortBoards<T extends { updatedAt: string }>(boards: readonly T[]): T[] {
  return [...boards].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** Everything we hold for the couple, as one JSON document they can keep. */
export function exportDocument(boards: readonly SavedBoard[], exportedAt: string): string {
  return JSON.stringify({ app: 'Wedding Worlds', format: 1, exportedAt, boards }, null, 2)
}
