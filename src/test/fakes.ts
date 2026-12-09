import type { BoardRow, BoardsTable } from '../data/accountRepository'
import type { Account, AuthService } from '../data/repository'

/** An in-memory `boards` table that behaves like the Supabase one for a single account. */
export function fakeTable(): BoardsTable & { rows: BoardRow[] } {
  const rows: BoardRow[] = []
  let clock = Date.parse('2026-01-01T00:00:00Z')
  const tick = () => new Date((clock += 1000)).toISOString()
  return {
    rows,
    async select() {
      return [...rows]
    },
    async selectOne(id) {
      return rows.find((r) => r.id === id) ?? null
    },
    async upsert(row) {
      const existing = rows.find((r) => r.id === row.id)
      const now = tick()
      if (existing) {
        Object.assign(existing, { data: row.data, plan: row.plan, updated_at: now })
        return existing
      }
      const created = { ...row, created_at: now, updated_at: now }
      rows.push(created)
      return created
    },
    async delete(id) {
      const i = rows.findIndex((r) => r.id === id)
      if (i >= 0) rows.splice(i, 1)
    },
    async deleteAll() {
      rows.length = 0
    },
  }
}

export function fakeAuth(start: Account | null = null): AuthService & { emit: (a: Account | null) => void; sent: string[]; deleted: boolean } {
  let account = start
  const listeners = new Set<(a: Account | null) => void>()
  const auth = {
    sent: [] as string[],
    deleted: false,
    emit(a: Account | null) {
      account = a
      listeners.forEach((l) => l(a))
    },
    async current() {
      return account
    },
    async sendLink(email: string) {
      auth.sent.push(email)
    },
    async signOut() {
      auth.emit(null)
    },
    onChange(listener: (a: Account | null) => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    async deleteAccount() {
      auth.deleted = true
      auth.emit(null)
    },
  }
  return auth
}
