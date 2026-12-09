import { getPlace } from './places'
import {
  DATE_CERTAINTY,
  DISTANCES,
  FLOWER_STYLES,
  GUEST_GROUPS,
  LANDSCAPES,
  MOTIF_KINDS,
  OUTFITS,
  REGIONS,
  TIMES_OF_DAY,
  WORDS,
} from './session'
import type { Option } from './session'
import type { Answers, BudgetFeedback, Person, Swatch, TensionChoice, YearMonth } from './types'
import { WORLDS } from './worlds'

/**
 * Turns untrusted data (a shared link, saved device data, a row from the server) into Answers.
 * Anything with the wrong shape is dropped field by field, never thrown, so a bad value can
 * only cost the couple that one answer.
 */

const HEX = /^#[0-9a-fA-F]{6}$/
const ID = /^[a-z0-9-]{1,40}$/

export const LIMITS = { text: 280, name: 60, role: 120, people: 20, palette: 8, rituals: 12, words: 3, tensions: 8 } as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  // Drop control characters; keep ordinary punctuation and any language.
  // oxlint-disable-next-line no-control-regex
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max)
  return clean
}

function oneOf<V extends string>(options: readonly Option<V>[], value: unknown): V | undefined {
  return options.find((o) => o.value === value)?.value
}

function manyOf<V extends string>(options: readonly Option<V>[], value: unknown, max: number): V[] | undefined {
  if (!Array.isArray(value)) return undefined
  const picks = value.map((v) => oneOf(options, v)).filter((v): v is V => v !== undefined)
  return [...new Set(picks)].slice(0, max)
}

function yearMonth(value: unknown): YearMonth | undefined {
  if (!isRecord(value)) return undefined
  const { year, month } = value
  if (typeof year !== 'number' || typeof month !== 'number') return undefined
  if (!Number.isInteger(year) || !Number.isInteger(month) || year < 2000 || year > 2100 || month < 1 || month > 12) return undefined
  return { year, month }
}

function swatches(value: unknown): Swatch[] | undefined {
  if (!Array.isArray(value)) return undefined
  const list = value
    .filter(isRecord)
    .map((s) => ({ name: text(s.name, 40) ?? '', hex: typeof s.hex === 'string' && HEX.test(s.hex) ? s.hex.toUpperCase() : '' }))
    .filter((s) => s.hex && s.name)
  return list.slice(0, LIMITS.palette)
}

function people(value: unknown): Person[] | undefined {
  if (!Array.isArray(value)) return undefined
  return value
    .filter(isRecord)
    .slice(0, LIMITS.people)
    .map((p) => {
      const person: Person = { name: text(p.name, LIMITS.name) ?? '', role: text(p.role, LIMITS.role) ?? '' }
      if (typeof p.age === 'number' && Number.isInteger(p.age) && p.age >= 0 && p.age < 120) person.age = p.age
      return person
    })
}

const FEEDBACK: readonly BudgetFeedback[] = ['too-high', 'about-right', 'more']
const CHOICES: readonly TensionChoice[] = ['a', 'b', 'both']

export function sanitizeAnswers(raw: unknown): Answers {
  if (!isRecord(raw)) return {}
  const out: Answers = {}

  if (isRecord(raw.motif)) {
    const kind = oneOf(MOTIF_KINDS, raw.motif.kind)
    if (kind) out.motif = { kind, description: text(raw.motif.description, LIMITS.text) ?? '' }
  }
  const words = manyOf(WORDS, raw.words, LIMITS.words)
  if (words) out.words = words
  const palette = swatches(raw.palette)
  if (palette?.length) out.palette = palette
  const guests = manyOf(GUEST_GROUPS, raw.guests, GUEST_GROUPS.length)
  if (guests?.length) out.guests = guests
  const ppl = people(raw.people)
  if (ppl) out.people = ppl
  const certainty = oneOf(DATE_CERTAINTY, raw.dateCertainty)
  if (certainty) out.dateCertainty = certainty
  if (isRecord(raw.timing)) {
    const planA = yearMonth(raw.timing.planA)
    if (planA) {
      const planB = yearMonth(raw.timing.planB)
      out.timing = planB ? { planA, planB } : { planA }
    }
  }
  const home = oneOf(REGIONS, raw.homeRegion)
  if (home) out.homeRegion = home
  const distance = oneOf(DISTANCES, raw.distance)
  if (distance) out.distance = distance
  const landscape = oneOf(LANDSCAPES, raw.landscape)
  if (landscape) out.landscape = landscape
  const world = WORLDS.find((w) => w.id === raw.worldId)
  if (world) out.worldId = world.id
  if (typeof raw.placeId === 'string' && getPlace(raw.placeId)) out.placeId = raw.placeId
  if (Array.isArray(raw.outfits)) {
    const outfits = raw.outfits.map((o) => oneOf(OUTFITS, o)).filter((o) => o !== undefined).slice(0, 2)
    if (outfits.length) out.outfits = outfits
  }
  if (isRecord(raw.tensions)) {
    const entries = Object.entries(raw.tensions)
      .filter(([id, v]) => ID.test(id) && CHOICES.includes(v as TensionChoice))
      .slice(0, LIMITS.tensions) as [string, TensionChoice][]
    if (entries.length) out.tensions = Object.fromEntries(entries)
  }
  const flowers = oneOf(FLOWER_STYLES, raw.flowers)
  if (flowers) out.flowers = flowers
  if (Array.isArray(raw.rituals)) {
    const ids = raw.rituals.filter((r): r is string => typeof r === 'string' && ID.test(r))
    out.rituals = [...new Set(ids)].slice(0, LIMITS.rituals)
  }
  const line = text(raw.line, LIMITS.text)
  if (line !== undefined) out.line = line
  const time = oneOf(TIMES_OF_DAY, raw.timeOfDay)
  if (time) out.timeOfDay = time
  if (isRecord(raw.budget) && FEEDBACK.includes(raw.budget.feedback as BudgetFeedback)) {
    const trims = Array.isArray(raw.budget.trims) ? raw.budget.trims.filter((t): t is string => typeof t === 'string' && ID.test(t)) : []
    const budget: NonNullable<Answers['budget']> = { feedback: raw.budget.feedback as BudgetFeedback, trims: [...new Set(trims)] }
    const acc = raw.budget.accepted
    if (isRecord(acc) && typeof acc.low === 'number' && typeof acc.high === 'number' && acc.low >= 0 && acc.high >= acc.low && acc.high < 10_000_000) {
      budget.accepted = { low: Math.round(acc.low), high: Math.round(acc.high) }
    }
    out.budget = budget
  }
  return out
}
