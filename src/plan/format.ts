import type { NextDate } from '../domain/plan'
import { parseDate } from '../domain/plan'

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export function formatDate(iso: string): string {
  const d = parseDate(iso)
  return d ? fmt.format(d) : iso
}

export function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`
}

export function describeNext(next: NextDate): string {
  const what = next.kind === 'decide' ? 'Decide by' : 'Book by'
  if (next.late) return `Do this now. The usual time was ${formatDate(next.date)}`
  if (next.days === 0) return `${what} today`
  if (next.soon) return `${what} ${formatDate(next.date)}, in ${next.days} day${next.days === 1 ? '' : 's'}`
  return `${what} ${formatDate(next.date)}`
}

/** "13:30" from minutes, and back. */
export function toTimeInput(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function fromTimeInput(value: string): number | undefined {
  const m = /^(\d{2}):(\d{2})$/.exec(value)
  if (!m) return undefined
  const minutes = Number(m[1]) * 60 + Number(m[2])
  return minutes < 1440 ? minutes : undefined
}

export function today(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
