import { estimate } from './estimate'
import { getPlace } from './places'
import type { Answers } from './types'

/**
 * The planning canvas: the board's twelve elements carried from dreaming to done.
 * Pure data and functions; the screen in src/plan drives it through planReducer.
 */

export type ElementStatus = 'dreaming' | 'decided' | 'booked' | 'done'
export const STATUSES: readonly { value: ElementStatus; label: string }[] = [
  { value: 'dreaming', label: 'Dreaming' },
  { value: 'decided', label: 'Decided' },
  { value: 'booked', label: 'Booked' },
  { value: 'done', label: 'Done' },
]

export interface Step {
  text: string
  done: boolean
}

export interface DayOfItem {
  /** Minutes after midnight on the day. */
  at: number
  text: string
}

export interface PlanElement {
  id: string
  title: string
  /** What the couple designs here; shown under the title. */
  about: string
  status: ElementStatus
  hidden: boolean
  custom: boolean
  notes: string
  vendor: { name: string; contact: string; link: string }
  /** Whole US dollars. estimate starts from the board's estimate; actual and paid are the couple's. */
  cost: { estimate: number; actual?: number; paid?: number }
  steps: Step[]
  helpers: string
  dayOf: DayOfItem[]
  /** Months before the wedding to decide, and to book or order. */
  lead: { decide: number; order: number }
  /** What to do when the date is already too close. */
  rush: string
}

export interface Plan {
  version: 1
  /** The exact day, once known (YYYY-MM-DD). Otherwise the 15th of the Plan A month is used. */
  date?: string
  elements: PlanElement[]
}

interface Template {
  id: string
  title: string
  about: string
  decide: number
  order: number
  steps: string[]
  rush: string
}

const TEMPLATES: readonly Template[] = [
  { id: 'setting', title: 'Setting', about: 'Ceremony place, backup plan, time of day', decide: 12, order: 10, steps: ['Check permits or venue rules', 'Pick a backup spot for bad weather', 'Book or file for the permit'], rush: 'Look for a public spot that needs no permit, or a weekday.' },
  { id: 'outfit-1', title: 'Outfit one', about: 'Silhouette, neckline, fabric, saved favourites. Rename it: the dress, the suit, the jumpsuit.', decide: 9, order: 8, steps: ['Book a try-on appointment', 'Order it', 'Find a tailor or seamstress'], rush: 'Buy off the rack or pre-loved and leave four weeks for alterations.' },
  { id: 'accessories', title: 'Accessories', about: 'Veil, shoes, jewellery, outerwear', decide: 5, order: 3, steps: ['Pick the pieces', 'Order each one', 'Try everything on together'], rush: 'Choose pieces in stock, or borrow something.' },
  { id: 'outfit-2', title: 'Outfit two', about: 'Suit, dress or something else; colour, boutonniere. Rename it to suit.', decide: 6, order: 5, steps: ['Decide buy or rent', 'Order it', 'Book a fitting'], rush: 'Rent, or buy off the rack and tailor it.' },
  { id: 'flowers', title: 'Flowers', about: 'Bouquet, boutonnieres, small pieces for kids or attendants', decide: 6, order: 4, steps: ['Save a few bouquet pictures', 'Book a florist or plan a market run', 'Confirm the pickup time'], rush: 'A local market or grocery florist the day before works well.' },
  { id: 'photo', title: 'Photo and video', about: 'Style, must-have shots, locations', decide: 12, order: 11, steps: ['Shortlist three photographers', 'Book and pay the deposit', 'Send the shot list'], rush: 'Ask for weekday or short-coverage openings, or a local newer photographer.' },
  { id: 'officiant', title: 'Officiant and vows', about: 'Ceremony style, vows, readings', decide: 6, order: 4, steps: ['Choose who marries you', 'Write your vows', 'Plan any readings'], rush: 'Many photographers and friends can be ordained online in a day; check local rules.' },
  { id: 'people', title: 'The people', about: 'Who stands with you, what they wear, roles for kids', decide: 6, order: 3, steps: ['Ask each person', 'Decide what they wear', 'Order their outfits'], rush: 'Let everyone wear something they own in your colours.' },
  { id: 'food', title: 'Food and cake', about: 'Dinner style, cake or dessert', decide: 6, order: 4, steps: ['Pick the dinner spot or caterer', 'Order the cake or dessert', 'Confirm numbers'], rush: 'Book a restaurant table; pick up a cake from a good bakery.' },
  { id: 'music', title: 'Music', about: 'Walk-in song, first dance, playlist', decide: 6, order: 3, steps: ['Pick the walk-in song', 'Pick the first dance', 'Make the playlist'], rush: 'A speaker and a playlist is enough.' },
  { id: 'stay', title: 'Stay', about: 'Where everyone sleeps, and getting there', decide: 12, order: 10, steps: ['Choose where to stay', 'Book it', 'Book travel'], rush: 'Check cancellations at nearby places, or stay one town over.' },
  { id: 'rings', title: 'Rings and paperwork', about: 'Bands, license, witnesses', decide: 4, order: 2, steps: ['Choose the bands', 'Order or size them', 'Get the marriage license'], rush: 'Pick bands in stock; check the license waiting period now.' },
]

export const ELEMENT_IDS = TEMPLATES.map((t) => t.id)

/** Share of each estimate line that lands on each element. */
const COST_SPLIT: Record<string, [string, number][]> = {
  photo: [['photo', 1]],
  officiant: [['officiant', 1]],
  outfits: [['outfit-1', 0.5], ['outfit-2', 0.35], ['accessories', 0.15]],
  flowers: [['flowers', 1]],
  stay: [['stay', 1]],
  travel: [['stay', 1]],
  food: [['food', 1]],
  reception: [['food', 1]],
  venue: [['setting', 1]],
}

function round50(n: number): number {
  return Math.round(n / 50) * 50
}

export function initialPlan(answers: Answers): Plan {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  const costs: Record<string, number> = {}
  if (place) {
    for (const line of estimate(answers, place, answers.budget?.trims ?? []).lines) {
      for (const [id, share] of COST_SPLIT[line.id] ?? []) costs[id] = (costs[id] ?? 0) + ((line.low + line.high) / 2) * share
    }
  }
  costs.rings = 900
  const party = (answers.guests ?? []).some((g) => g === 'friends' || g === 'everyone')
  if (party) costs.music = 1500
  return {
    version: 1,
    elements: TEMPLATES.map((t) => ({
      id: t.id,
      title: t.title,
      about: t.about,
      status: 'dreaming',
      hidden: t.id === 'music' && !party,
      custom: false,
      notes: '',
      vendor: { name: '', contact: '', link: '' },
      cost: { estimate: round50(costs[t.id] ?? 0) },
      steps: t.steps.map((text) => ({ text, done: false })),
      helpers: '',
      dayOf: [],
      lead: { decide: t.decide, order: t.order },
      rush: t.rush,
    })),
  }
}

// ---- Dates ----

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function parseDate(value: string): Date | undefined {
  const m = ISO_DATE.exec(value)
  if (!m) return undefined
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCMonth() === +m[2] - 1 ? d : undefined
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function monthsBefore(date: string, months: number): string {
  const d = parseDate(date)!
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - months, 1))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(d.getUTCDate(), lastDay))
  return isoDate(target)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to)!.getTime() - parseDate(from)!.getTime()) / 86_400_000)
}

export function weddingDate(plan: Plan, answers: Answers): string | undefined {
  if (plan.date && parseDate(plan.date)) return plan.date
  const a = answers.timing?.planA
  return a ? `${a.year}-${String(a.month).padStart(2, '0')}-15` : undefined
}

export type DateKind = 'decide' | 'order'

export interface Dated {
  elementId: string
  title: string
  kind: DateKind
  date: string
}

/** Decide-by and order-by dates for one element. */
export function elementDates(el: PlanElement, wedding: string): Dated[] {
  return [
    { elementId: el.id, title: el.title, kind: 'decide', date: monthsBefore(wedding, el.lead.decide) },
    { elementId: el.id, title: el.title, kind: 'order', date: monthsBefore(wedding, el.lead.order) },
  ]
}

/** Which dates still matter: decide-by until decided, order-by until booked. */
function open(el: PlanElement, kind: DateKind): boolean {
  if (el.status === 'done' || el.status === 'booked') return false
  return kind === 'order' || el.status === 'dreaming'
}

export interface NextDate extends Dated {
  days: number
  soon: boolean
  late: boolean
}

export function nextDate(el: PlanElement, wedding: string | undefined, today: string): NextDate | undefined {
  if (!wedding) return undefined
  const pending = elementDates(el, wedding).filter((d) => open(el, d.kind))
  const first = pending[0]
  if (!first) return undefined
  const days = daysBetween(today, first.date)
  return { ...first, days, soon: days >= 0 && days <= 30, late: days < 0 }
}

/** Every open date on visible elements, earliest first. */
export function timeline(plan: Plan, answers: Answers): Dated[] {
  const wedding = weddingDate(plan, answers)
  if (!wedding) return []
  return plan.elements
    .filter((el) => !el.hidden)
    .flatMap((el) => elementDates(el, wedding).filter((d) => open(el, d.kind)))
    .sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind))
}

// ---- Money ----

export interface Totals {
  estimated: number
  committed: number
  paid: number
}

/** Estimated uses the real price where there is one. Committed counts booked and done elements. */
export function totals(plan: Plan): Totals {
  const visible = plan.elements.filter((e) => !e.hidden)
  return {
    estimated: visible.reduce((s, e) => s + (e.cost.actual ?? e.cost.estimate), 0),
    committed: visible.filter((e) => e.status === 'booked' || e.status === 'done').reduce((s, e) => s + (e.cost.actual ?? e.cost.estimate), 0),
    paid: visible.reduce((s, e) => s + (e.cost.paid ?? 0), 0),
  }
}

export function progress(plan: Plan): { done: number; total: number } {
  const visible = plan.elements.filter((e) => !e.hidden)
  return { done: visible.filter((e) => e.status === 'booked' || e.status === 'done').length, total: visible.length }
}

// ---- Changes ----

export type PlanAction =
  | { type: 'status'; id: string; status: ElementStatus }
  | { type: 'update'; id: string; patch: Partial<Pick<PlanElement, 'title' | 'notes' | 'vendor' | 'cost' | 'helpers' | 'lead'>> }
  | { type: 'hide'; id: string; hidden: boolean }
  | { type: 'add'; id: string; title: string }
  | { type: 'remove'; id: string }
  | { type: 'step-toggle'; id: string; index: number }
  | { type: 'step-add'; id: string; text: string }
  | { type: 'step-remove'; id: string; index: number }
  | { type: 'dayof-add'; id: string; item: DayOfItem }
  | { type: 'dayof-remove'; id: string; index: number }
  | { type: 'date'; date: string | undefined }

const MAX_ELEMENTS = 30

function updateEl(plan: Plan, id: string, change: (el: PlanElement) => PlanElement): Plan {
  return { ...plan, elements: plan.elements.map((el) => (el.id === id ? change(el) : el)) }
}

export function planReducer(plan: Plan, action: PlanAction): Plan {
  switch (action.type) {
    case 'status':
      return updateEl(plan, action.id, (el) => ({ ...el, status: action.status }))
    case 'update':
      return updateEl(plan, action.id, (el) => ({ ...el, ...action.patch, title: (action.patch.title ?? el.title).slice(0, 60) || el.title }))
    case 'hide':
      return updateEl(plan, action.id, (el) => ({ ...el, hidden: action.hidden }))
    case 'add': {
      const title = action.title.trim().slice(0, 60)
      if (!title || plan.elements.length >= MAX_ELEMENTS || plan.elements.some((e) => e.id === action.id)) return plan
      const el: PlanElement = {
        id: action.id,
        title,
        about: 'Something of your own',
        status: 'dreaming',
        hidden: false,
        custom: true,
        notes: '',
        vendor: { name: '', contact: '', link: '' },
        cost: { estimate: 0 },
        steps: [],
        helpers: '',
        dayOf: [],
        lead: { decide: 4, order: 2 },
        rush: 'Pick something you can get locally.',
      }
      return { ...plan, elements: [...plan.elements, el] }
    }
    case 'remove':
      return { ...plan, elements: plan.elements.filter((e) => !(e.id === action.id && e.custom)) }
    case 'step-toggle':
      return updateEl(plan, action.id, (el) => ({ ...el, steps: el.steps.map((s, i) => (i === action.index ? { ...s, done: !s.done } : s)) }))
    case 'step-add': {
      const text = action.text.trim().slice(0, 120)
      return text ? updateEl(plan, action.id, (el) => (el.steps.length >= 12 ? el : { ...el, steps: [...el.steps, { text, done: false }] })) : plan
    }
    case 'step-remove':
      return updateEl(plan, action.id, (el) => ({ ...el, steps: el.steps.filter((_, i) => i !== action.index) }))
    case 'dayof-add': {
      const text = action.item.text.trim().slice(0, 160)
      if (!text) return plan
      return updateEl(plan, action.id, (el) => ({ ...el, dayOf: [...el.dayOf, { at: action.item.at, text }].sort((a, b) => a.at - b.at).slice(0, 20) }))
    }
    case 'dayof-remove':
      return updateEl(plan, action.id, (el) => ({ ...el, dayOf: el.dayOf.filter((_, i) => i !== action.index) }))
    case 'date':
      return action.date && parseDate(action.date) ? { ...plan, date: action.date } : { ...plan, date: undefined }
  }
}

// ---- Untrusted data ----

const STATUS_VALUES = STATUSES.map((s) => s.value)
const SAFE_ID = /^[a-z0-9-]{1,40}$/

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : ''
}

function money(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 10_000_000 ? Math.round(v) : undefined
}

function months(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 24 ? v : fallback
}

/** Rebuilds a plan from saved data, keeping what is valid and filling gaps from the defaults. */
export function revivePlan(raw: unknown, answers: Answers): Plan {
  const base = initialPlan(answers)
  if (typeof raw !== 'object' || raw === null) return base
  const v = raw as Record<string, unknown>
  if (v.version !== 1 || !Array.isArray(v.elements)) return base
  const templates = new Map(base.elements.map((e) => [e.id, e]))
  const seen = new Set<string>()
  const elements: PlanElement[] = []
  for (const item of v.elements.slice(0, MAX_ELEMENTS)) {
    if (typeof item !== 'object' || item === null) continue
    const e = item as Record<string, unknown>
    if (typeof e.id !== 'string' || !SAFE_ID.test(e.id) || seen.has(e.id)) continue
    const template = templates.get(e.id)
    if (!template && e.custom !== true) continue
    seen.add(e.id)
    const fallback = template ?? planReducer({ version: 1, elements: [] }, { type: 'add', id: e.id, title: str(e.title, 60) || 'Our own' }).elements[0]
    if (!fallback) continue
    const vendor = (typeof e.vendor === 'object' && e.vendor) || {}
    const cost = (typeof e.cost === 'object' && e.cost) || {}
    const lead = (typeof e.lead === 'object' && e.lead) || {}
    const c = cost as Record<string, unknown>
    elements.push({
      ...fallback,
      title: str(e.title, 60) || fallback.title,
      status: STATUS_VALUES.includes(e.status as ElementStatus) ? (e.status as ElementStatus) : 'dreaming',
      hidden: e.hidden === true,
      notes: str(e.notes, 2000),
      vendor: {
        name: str((vendor as Record<string, unknown>).name, 120),
        contact: str((vendor as Record<string, unknown>).contact, 200),
        link: safeLink(str((vendor as Record<string, unknown>).link, 500)),
      },
      cost: { estimate: money(c.estimate) ?? fallback.cost.estimate, actual: money(c.actual), paid: money(c.paid) },
      steps: Array.isArray(e.steps)
        ? e.steps
            .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
            .slice(0, 12)
            .map((s) => ({ text: str(s.text, 120), done: s.done === true }))
            .filter((s) => s.text)
        : fallback.steps,
      helpers: str(e.helpers, 300),
      dayOf: Array.isArray(e.dayOf)
        ? e.dayOf
            .filter((d): d is Record<string, unknown> => typeof d === 'object' && d !== null)
            .filter((d) => typeof d.at === 'number' && d.at >= 0 && d.at < 1440)
            .slice(0, 20)
            .map((d) => ({ at: Math.round(d.at as number), text: str(d.text, 160) }))
            .filter((d) => d.text)
        : [],
      lead: { decide: months((lead as Record<string, unknown>).decide, fallback.lead.decide), order: months((lead as Record<string, unknown>).order, fallback.lead.order) },
    })
  }
  // Any standard element missing from saved data comes back with its defaults.
  for (const el of base.elements) if (!seen.has(el.id)) elements.push(el)
  const plan: Plan = { version: 1, elements }
  if (typeof v.date === 'string' && parseDate(v.date)) plan.date = v.date
  return plan
}

/** Only web links are kept, so a saved link can never run script. */
export function safeLink(value: string): string {
  const v = value.trim()
  if (!v) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}
