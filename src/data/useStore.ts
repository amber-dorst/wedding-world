import { track } from '../analytics/analytics'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { type Backend, moveDeviceBoards } from './backend'
import type { Account, BoardRepository } from './repository'

export interface Store {
  /** Undefined while we are still checking for a signed-in account. */
  account: Account | null | undefined
  repo: BoardRepository
  canSignIn: boolean
  /** Changes whenever the stored boards may have changed, so lists can refresh. */
  revision: number
  touch: () => void
  /** Set briefly after sign-in when device boards moved into the account. */
  moved: number
}

/** `loading` is true while the account service is still being fetched; nothing saves until we know where to. */
export function useStore(backend: Backend, loading = false): Store {
  const [signedIn, setAccount] = useState<Account | null | undefined>(undefined)
  const account = backend.auth ? signedIn : loading ? undefined : null
  const [revision, setRevision] = useState(0)
  const [moved, setMoved] = useState(0)
  const touch = useCallback(() => setRevision((r) => r + 1), [])

  useEffect(() => {
    const auth = backend.auth
    if (!auth) return
    let live = true
    auth
      .current()
      .then((a) => live && setAccount(a))
      .catch(() => live && setAccount(null))
    const stop = auth.onChange((a) => {
      if (!live) return
      setAccount(a)
      if (a) track('Signed in')
      if (a && backend.account) {
        moveDeviceBoards(backend.device, backend.account)
          .then((n) => {
            if (!live) return
            setMoved(n)
            setRevision((r) => r + 1)
          })
          .catch(() => undefined)
      }
    })
    return () => {
      live = false
      stop()
    }
  }, [backend])

  const repo = useMemo(() => (account && backend.account ? backend.account : backend.device), [account, backend])
  return { account, repo, canSignIn: Boolean(backend.auth), revision, touch, moved }
}
