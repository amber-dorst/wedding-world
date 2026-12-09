import { type Candidate, candidates, describeCandidates } from './engine'
import { getPlace } from './places'
import type { Answers, WorldId } from './types'
import { getWorld } from './worlds'

/**
 * The contract with the Claude-powered designer (supabase/functions/designer).
 *
 * The designer never invents places: we send a shortlist from our own catalogue and it
 * picks up to three and says why, in the couple's terms. Everything it returns is
 * validated here; anything off falls back to the scripted engine.
 *
 * Minimum data: no names of people, no ages, no exact date, no budget.
 */

export const SHORTLIST_SIZE = 8
export const MAX_WHY = 220

export interface DesignerRequest {
  version: 1
  story?: { kind: string; text: string }
  words: string[]
  palette: string[]
  guests: string[]
  home?: string
  distance?: string
  landscape?: string
  month?: number
  timeOfDay?: string
  shortlist: { id: string; world: string; name: string; note: string; travel: string }[]
}

export interface DesignerPick {
  placeId: string
  why: string
}

export interface DesignerResult {
  picks: DesignerPick[]
}

export function shortlistFor(answers: Answers): Candidate[] {
  return candidates(answers, SHORTLIST_SIZE)
}

export function designerRequest(answers: Answers, shortlist: readonly Candidate[]): DesignerRequest {
  const request: DesignerRequest = {
    version: 1,
    words: [...(answers.words ?? [])],
    palette: (answers.palette ?? []).map((s) => s.name),
    guests: [...(answers.guests ?? [])],
    shortlist: shortlist.map((c) => ({
      id: c.place.id,
      world: getWorld(c.worldId).name,
      name: `${c.place.name}, ${c.place.area}`,
      note: c.place.note,
      travel: c.travel,
    })),
  }
  if (answers.motif?.description.trim()) request.story = { kind: answers.motif.kind, text: answers.motif.description.trim().slice(0, 280) }
  if (answers.homeRegion) request.home = answers.homeRegion
  if (answers.distance) request.distance = answers.distance
  if (answers.landscape) request.landscape = answers.landscape
  if (answers.timing) request.month = answers.timing.planA.month
  if (answers.timeOfDay) request.timeOfDay = answers.timeOfDay
  return request
}

function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  // oxlint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim()
  return text ? text.slice(0, max) : undefined
}

/** Keeps only picks from the shortlist, each once, with a short plain-text reason. */
export function validateDesign(raw: unknown, shortlist: readonly Candidate[]): DesignerResult | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const v = raw as Record<string, unknown>
  if (!Array.isArray(v.picks)) return undefined
  const allowed = new Set(shortlist.map((c) => c.place.id))
  const seen = new Set<string>()
  const picks: DesignerPick[] = []
  for (const item of v.picks) {
    if (typeof item !== 'object' || item === null) continue
    const p = item as Record<string, unknown>
    const why = cleanText(p.why, MAX_WHY)
    if (typeof p.placeId !== 'string' || !allowed.has(p.placeId) || seen.has(p.placeId) || !why) continue
    seen.add(p.placeId)
    picks.push({ placeId: p.placeId, why })
    if (picks.length === 3) break
  }
  return picks.length ? { picks } : undefined
}

/** The designer's picks as candidates, keeping the world each place had on the shortlist. */
export function designedCandidates(answers: Answers, shortlist: readonly Candidate[], result: DesignerResult): Candidate[] {
  const byId = new Map(shortlist.map((c) => [c.place.id, c]))
  const chosen = result.picks.flatMap((p) => {
    const c = byId.get(p.placeId)
    const place = c && getPlace(c.place.id)
    return c && place ? [{ place, worldId: c.worldId as WorldId, why: p.why }] : []
  })
  return describeCandidates(answers, chosen)
}
