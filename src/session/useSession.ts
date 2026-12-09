import { useEffect, useReducer } from 'react'
import { sessionReducer } from '../domain/sessionState'
import { loadSession, saveSession } from './storage'

/** The session state, saved to this device on every change. */
export function useSession() {
  const [state, dispatch] = useReducer(sessionReducer, undefined, () => loadSession())
  useEffect(() => saveSession(state), [state])
  return [state, dispatch] as const
}
