import { useEffect, useState } from 'react'

/** Hash routes: #/session, #/board, #/b/<shared board>, #/plan, #/account. Empty means home. */
export function currentRoute(hash: string = location.hash): string {
  return hash.replace(/^#\/?/, '')
}

export function navigate(route: string): void {
  location.hash = route ? `/${route}` : ''
}

export function useRoute(): string {
  const [route, setRoute] = useState(() => currentRoute())
  useEffect(() => {
    const onChange = () => setRoute(currentRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
