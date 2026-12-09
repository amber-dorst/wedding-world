import { type SavedBoard, reviveSavedBoard, sortBoards, summarize } from '../domain/boards'
import type { BoardRepository } from './repository'

export const BOARDS_KEY = 'ww.boards.v1'

/** Boards kept in this browser's localStorage. Works with no account and no network. */
export function deviceRepository(storage: Storage | undefined = globalThis.localStorage): BoardRepository {
  const read = (): SavedBoard[] => {
    try {
      const raw = storage?.getItem(BOARDS_KEY)
      const list: unknown = raw ? JSON.parse(raw) : []
      return Array.isArray(list) ? list.map(reviveSavedBoard).filter((b): b is SavedBoard => b !== undefined) : []
    } catch {
      return []
    }
  }
  const write = (boards: SavedBoard[]) => {
    if (!storage) throw new Error('This browser is not letting us save.')
    storage.setItem(BOARDS_KEY, JSON.stringify(boards))
  }

  return {
    kind: 'device',
    async list() {
      return sortBoards(read()).map(summarize)
    },
    async get(id) {
      return read().find((b) => b.id === id)
    },
    async save(board) {
      const current = read()
      const existing = current.find((b) => b.id === board.id)
      const stored = existing ? { ...board, createdAt: existing.createdAt } : board
      write([...current.filter((b) => b.id !== board.id), stored])
      return stored
    },
    async remove(id) {
      write(read().filter((b) => b.id !== id))
    },
    async all() {
      return sortBoards(read())
    },
    async removeAll() {
      storage?.removeItem(BOARDS_KEY)
    },
  }
}
