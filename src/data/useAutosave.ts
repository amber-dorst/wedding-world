import { type Dispatch, useEffect, useRef, useState } from 'react'
import type { SessionAction, SessionState } from '../domain/sessionState'
import { newId } from './repository'
import type { Store } from './useStore'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

/** Keeps a finished board saved (device or account), a moment after each change. */
export function useAutosave(state: SessionState, dispatch: Dispatch<SessionAction>, store: Store, delay = 600): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>('idle')
  const { repo, touch, account } = store
  const idRef = useRef(state.boardId)
  useEffect(() => {
    idRef.current = state.boardId
  }, [state.boardId])
  const ready = state.finished && Boolean(state.answers.placeId) && account !== undefined

  useEffect(() => {
    if (!ready) return
    let live = true
    const timer = setTimeout(async () => {
      const id = idRef.current ?? newId()
      const now = new Date().toISOString()
      setStatus('saving')
      try {
        await repo.save({ id, answers: state.answers, plan: state.plan, createdAt: now, updatedAt: now })
        if (!live) return
        if (id !== idRef.current) {
          idRef.current = id
          dispatch({ type: 'saved', boardId: id })
        }
        setStatus('saved')
        touch()
      } catch {
        if (live) setStatus('error')
      }
    }, delay)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [ready, state.answers, state.plan, repo, dispatch, touch, delay])

  return status
}
