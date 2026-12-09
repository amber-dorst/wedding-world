import { planDay } from './dayplan'
import type { Plan } from './plan'
import type { Answers } from './types'

export interface ShowItem {
  at: number
  text: string
  /** Which element it came from; absent for the light and the board's day plan. */
  element?: string
  light?: boolean
}

/** The day in time order: the board's plan worked back from the light, plus each element's own day-of details. */
export function runOfShow(plan: Plan, answers: Answers, day?: number): ShowItem[] {
  // An exact date, once set, wins over the Plan A month.
  const exact = plan.date ? { year: Number(plan.date.slice(0, 4)), month: Number(plan.date.slice(5, 7)), day: Number(plan.date.slice(8, 10)) } : undefined
  const forDay = exact ? { ...answers, timing: { planA: { year: exact.year, month: exact.month } } } : answers
  const light = planDay(forDay, day ?? exact?.day ?? 15)
  const items: ShowItem[] = (light?.items ?? []).map((i) => ({ at: i.at, text: i.label, light: i.light }))
  for (const el of plan.elements) {
    if (el.hidden) continue
    for (const d of el.dayOf) items.push({ at: d.at, text: d.text, element: el.title })
  }
  return items.sort((a, b) => a.at - b.at)
}
