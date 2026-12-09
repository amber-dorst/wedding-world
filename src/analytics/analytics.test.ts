import { afterEach, describe, expect, it } from 'vitest'
import { routeForAnalytics, startAnalytics } from './analytics'

describe('analytics', () => {
  afterEach(() => {
    delete window.plausible
    document.head.innerHTML = ''
  })

  it('never sends a shared board or an element id', () => {
    expect(routeForAnalytics('#/b/1eyJ3b3JsZElkIjoi')).toBe('/b')
    expect(routeForAnalytics('#/plan/e/c-1234abcd')).toBe('/plan/e')
    expect(routeForAnalytics('#/plan/timeline')).toBe('/plan/timeline')
    expect(routeForAnalytics('#/board')).toBe('/board')
    expect(routeForAnalytics('')).toBe('/')
    expect(routeForAnalytics('#/anything-else?email=x')).toBe('/other')
  })

  it('stays off without a domain, and loads the manual script with one', () => {
    expect(startAnalytics({})).toBe(false)
    expect(document.querySelector('script')).toBeNull()
    expect(startAnalytics({ VITE_PLAUSIBLE_DOMAIN: 'weddingworlds.app' })).toBe(true)
    const script = document.querySelector('script')!
    expect(script.src).toBe('https://plausible.io/js/script.manual.js')
    expect(script.dataset.domain).toBe('weddingworlds.app')
    expect(window.plausible?.q?.length).toBe(1)
  })
})
