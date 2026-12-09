import { type Dated, isoDate, parseDate } from './plan'

/** An iCalendar file (RFC 5545) with one all-day event per date, for the couple's own calendar. */

function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Lines longer than 75 octets continue on the next line after a space. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const parts: string[] = []
  let current = ''
  let size = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (size + n > (parts.length ? 74 : 75)) {
      parts.push(current)
      current = ''
      size = 0
    }
    current += ch
    size += n
  }
  parts.push(current)
  return parts.join('\r\n ')
}

const compact = (date: string) => date.replace(/-/g, '')

export interface IcsEvent {
  uid: string
  date: string
  summary: string
  description?: string
}

export function datesToEvents(dates: readonly Dated[], weddingDate: string | undefined, placeName: string | undefined): IcsEvent[] {
  const events: IcsEvent[] = dates.map((d) => ({
    uid: `${d.elementId}-${d.kind}`,
    date: d.date,
    summary: `${d.kind === 'decide' ? 'Decide' : 'Book or order'}: ${d.title}`,
    description: 'From your Wedding Worlds plan.',
  }))
  if (weddingDate) events.push({ uid: 'wedding-day', date: weddingDate, summary: placeName ? `Our wedding, ${placeName}` : 'Our wedding' })
  return events
}

export function toIcs(events: readonly IcsEvent[], now: Date): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Worlds//Plan//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Our wedding plan']
  for (const e of events) {
    const start = parseDate(e.date)
    if (!start) continue
    const end = new Date(start.getTime() + 86_400_000)
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}@wedding-worlds`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(isoDate(end))}`,
      `SUMMARY:${escapeText(e.summary)}`,
      ...(e.description ? [`DESCRIPTION:${escapeText(e.description)}`] : []),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
