import type { YearMonth } from './types'

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function thisMonth(now: Date = new Date()): YearMonth {
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

export function formatMonth(m: YearMonth, short = false): string {
  const name = MONTHS[m.month - 1]
  return `${short ? name.slice(0, 3) : name} ${m.year}`
}

export function monthName(month: number): string {
  return MONTHS[month - 1]
}
