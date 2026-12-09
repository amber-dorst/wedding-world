import { useEffect, useMemo, useState } from 'react'
import type { Candidate } from '../domain/engine'
import { designedCandidates, designerRequest, shortlistFor, validateDesign } from '../domain/designer'
import type { Answers } from '../domain/types'
import { type DesignerEndpoint, askDesigner, designerEndpoint } from './client'

export interface Designed {
  candidates: Candidate[]
  source: 'designer' | 'scripted'
  loading: boolean
}

const CONFIGURED = designerEndpoint()

/** One call per distinct request per page load, so going back and forth costs nothing. */
const cache = new Map<string, Promise<unknown>>()

/**
 * Places to compare. Shows the scripted three at once; when the designer is switched on,
 * replaces them with its picks if they arrive valid and in time.
 */
export function useDesigner(answers: Answers, endpoint: DesignerEndpoint | undefined = CONFIGURED, fetchImpl?: typeof fetch): Designed {
  const shortlist = useMemo(() => shortlistFor(answers), [answers])
  const scripted = useMemo(() => shortlist.slice(0, 3), [shortlist])
  const request = useMemo(() => designerRequest(answers, shortlist), [answers, shortlist])
  const key = JSON.stringify(request)
  const [result, setResult] = useState<{ key: string; designed?: Designed }>()

  useEffect(() => {
    if (!endpoint) return
    let live = true
    let call = cache.get(key)
    if (!call) {
      call = askDesigner(endpoint, JSON.parse(key), fetchImpl)
      cache.set(key, call)
      // A failed call may be retried on a later visit.
      call.then((raw) => raw === undefined && cache.delete(key))
    }
    call.then((raw) => {
      if (!live) return
      const valid = validateDesign(raw, shortlist)
      setResult({
        key,
        designed: valid ? { candidates: designedCandidates(answers, shortlist, valid), source: 'designer', loading: false } : undefined,
      })
    })
    return () => {
      live = false
    }
    // The request key captures everything the call depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, endpoint])

  if (endpoint && result?.key === key && result.designed) {
    // A place the couple already picked never disappears from under them.
    const picked = shortlist.find((c) => c.place.id === answers.placeId)
    const list = result.designed.candidates
    return picked && !list.some((c) => c.place.id === picked.place.id) ? { ...result.designed, candidates: [...list, picked] } : result.designed
  }
  return { candidates: scripted, source: 'scripted', loading: Boolean(endpoint) && result?.key !== key }
}
