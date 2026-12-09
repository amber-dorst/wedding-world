import type { YearMonth } from './types'

export interface LeadTime {
  task: string
  /** How many months before the wedding month this should be done. Typical starting points, not rules. */
  monthsBefore: number
}

/** Typical lead times, from the founder's own planning and the PRD. Couples can edit any of them. */
export const LEAD_TIMES: readonly LeadTime[] = [
  { task: 'Book the photographer', monthsBefore: 12 },
  { task: 'Book where you stay', monthsBefore: 12 },
  { task: 'Ask about ceremony permits', monthsBefore: 10 },
  { task: 'Order the outfits', monthsBefore: 8 },
  { task: 'Partner, kids and family outfits', monthsBefore: 6 },
  { task: 'Book flowers, hair and makeup, and dinner', monthsBefore: 4 },
  { task: 'Alterations and first vow drafts', monthsBefore: 2 },
  { task: 'Final timeline with the photographer', monthsBefore: 1 },
]

export function addMonths(date: YearMonth, delta: number): YearMonth {
  const index = date.year * 12 + (date.month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export function monthsBetween(from: YearMonth, to: YearMonth): number {
  return to.year * 12 + to.month - (from.year * 12 + from.month)
}

export interface Deadline {
  task: string
  by: YearMonth
  /** True when this deadline is already past (or this month) as of today. */
  tight: boolean
}

/** Works back from the wedding month to a dated list, earliest first. */
export function deadlinesFor(wedding: YearMonth, today: YearMonth, leadTimes = LEAD_TIMES): Deadline[] {
  return leadTimes
    .map((lead) => {
      const by = addMonths(wedding, -lead.monthsBefore)
      return { task: lead.task, by, tight: monthsBetween(today, by) <= 0 }
    })
    .sort((a, b) => monthsBetween(b.by, a.by))
}
