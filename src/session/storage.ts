import { initialSession, reviveSession, type SessionState } from '../domain/sessionState'

export const SESSION_KEY = 'ww.session.v1'

/** Reads the saved session. Bad or missing data starts a fresh session instead of crashing. */
export function loadSession(storage: Storage | undefined = globalThis.localStorage): SessionState {
  try {
    const raw = storage?.getItem(SESSION_KEY)
    return raw ? reviveSession(JSON.parse(raw)) : initialSession
  } catch {
    return initialSession
  }
}

export function saveSession(state: SessionState, storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(SESSION_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode): the session still works, it just won't survive a reload.
  }
}

export function clearSession(storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.removeItem(SESSION_KEY)
  } catch {
    // Ignore: nothing to clear.
  }
}
