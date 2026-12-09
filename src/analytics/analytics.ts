/**
 * Privacy-friendly analytics (Plausible): cookieless, no personal data. Off unless the build
 * sets VITE_PLAUSIBLE_DOMAIN. Page addresses are reduced to the route name, so a shared
 * board (which travels in the link) or an element id never reaches the analytics server.
 */

export type EventName = 'Session started' | 'Board finished' | 'Share link copied' | 'Card saved' | 'Plan opened' | 'Element booked' | 'Calendar exported' | 'Signed in'

type Plausible = ((event: string, options?: { u?: string; props?: Record<string, string> }) => void) & { q?: unknown[] }

declare global {
  interface Window {
    plausible?: Plausible
  }
}

/** '#/b/1abc...' becomes '/b', '#/plan/e/photo' becomes '/plan/e'. */
export function routeForAnalytics(hash: string): string {
  const route = hash.replace(/^#\/?/, '')
  if (!route) return '/'
  const [first, second] = route.split('/')
  if (first === 'b') return '/b'
  if (first === 'plan' && second === 'e') return '/plan/e'
  if (first === 'plan' && (second === 'timeline' || second === 'day')) return `/plan/${second}`
  return ['session', 'board', 'share', 'plan', 'account'].includes(first) ? `/${first}` : '/other'
}

let domain: string | undefined

export function startAnalytics(env: Record<string, string | undefined> = import.meta.env, doc: Document = document): boolean {
  const d = env.VITE_PLAUSIBLE_DOMAIN?.trim()
  if (!d || !/^[a-z0-9.-]+$/i.test(d)) return false
  domain = d
  const queue: Plausible = Object.assign((...args: unknown[]) => void (queue.q ??= []).push(args), { q: [] as unknown[] })
  window.plausible ??= queue
  const script = doc.createElement('script')
  script.defer = true
  script.dataset.domain = d
  // The manual variant sends nothing until we call pageview ourselves, with a cleaned address.
  script.src = 'https://plausible.io/js/script.manual.js'
  doc.head.appendChild(script)
  pageview()
  window.addEventListener('hashchange', () => pageview())
  return true
}

function pageview() {
  window.plausible?.('pageview', { u: `${location.origin}${routeForAnalytics(location.hash)}` })
}

export function track(event: EventName, props?: Record<string, string>): void {
  if (!domain) return
  window.plausible?.(event, { u: `${location.origin}${routeForAnalytics(location.hash)}`, ...(props ? { props } : {}) })
}
