import { type SavedBoard, reviveSavedBoard, sortBoards, summarize } from '../domain/boards'
import type { BoardRepository } from './repository'

/** One row of the `boards` table (see supabase/migrations). */
export interface BoardRow {
  id: string
  data: unknown
  plan: unknown
  created_at: string
  updated_at: string
}

/** The few table operations the repository needs. Supabase implements it in supabase.ts; tests fake it. */
export interface BoardsTable {
  select(): Promise<BoardRow[]>
  selectOne(id: string): Promise<BoardRow | null>
  upsert(row: { id: string; data: unknown; plan: unknown }): Promise<BoardRow>
  delete(id: string): Promise<void>
  deleteAll(): Promise<void>
}

function fromRow(row: BoardRow): SavedBoard | undefined {
  return reviveSavedBoard({
    id: row.id,
    answers: row.data,
    plan: row.plan ?? undefined,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  })
}

/** Boards in the couple's account. Row-level security on the server keeps each account to its own rows. */
export function accountRepository(table: BoardsTable): BoardRepository {
  const all = async () => sortBoards((await table.select()).map(fromRow).filter((b): b is SavedBoard => b !== undefined))
  return {
    kind: 'account',
    async list() {
      return (await all()).map(summarize)
    },
    async get(id) {
      const row = await table.selectOne(id)
      return row ? fromRow(row) : undefined
    },
    async save(board) {
      const row = await table.upsert({ id: board.id, data: board.answers, plan: board.plan ?? null })
      return fromRow(row) ?? board
    },
    remove: (id) => table.delete(id),
    all,
    removeAll: () => table.deleteAll(),
  }
}
