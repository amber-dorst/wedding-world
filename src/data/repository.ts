import type { BoardSummary, SavedBoard } from '../domain/boards'

/** Where boards live. The app talks only to this, so the store can change without touching screens. */
export interface BoardRepository {
  readonly kind: 'device' | 'account'
  list(): Promise<BoardSummary[]>
  get(id: string): Promise<SavedBoard | undefined>
  /** Creates or replaces. Returns the board as stored. */
  save(board: SavedBoard): Promise<SavedBoard>
  remove(id: string): Promise<void>
  /** Every board in full, for export and for moving device boards into an account. */
  all(): Promise<SavedBoard[]>
  removeAll(): Promise<void>
}

export interface Account {
  id: string
  email: string
}

/** Sign-in by emailed link. Absent when no backend is configured: the app then saves to the device only. */
export interface AuthService {
  current(): Promise<Account | null>
  sendLink(email: string, redirectTo: string): Promise<void>
  signOut(): Promise<void>
  onChange(listener: (account: Account | null) => void): () => void
  /** Removes the account and everything in it, on the server. */
  deleteAccount(): Promise<void>
}

export function newId(): string {
  return crypto.randomUUID()
}
