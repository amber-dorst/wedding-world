import { describe, expect, it } from 'vitest'
import { NORTH_SHORE } from '../test/fixtures'
import { datesToEvents, toIcs } from './ics'
import {
  ELEMENT_IDS,
  type Plan,
  initialPlan,
  monthsBefore,
  nextDate,
  planReducer,
  progress,
  revivePlan,
  safeLink,
  timeline,
  totals,
  weddingDate,
} from './plan'
import { runOfShow } from './runOfShow'

const plan = () => initialPlan(NORTH_SHORE)

describe('the planning canvas', () => {
  it('starts with the twelve elements, all dreaming, priced from the board estimate', () => {
    const p = plan()
    expect(ELEMENT_IDS).toHaveLength(12)
    expect(p.elements.map((e) => e.id)).toEqual(ELEMENT_IDS)
    expect(p.elements.every((e) => e.status === 'dreaming')).toBe(true)
    expect(p.elements.find((e) => e.id === 'photo')!.cost.estimate).toBeGreaterThan(2000)
    // An intimate wedding hides music until the couple wants it.
    expect(p.elements.find((e) => e.id === 'music')!.hidden).toBe(true)
    expect(initialPlan({ ...NORTH_SHORE, guests: ['everyone'] }).elements.find((e) => e.id === 'music')!.hidden).toBe(false)
  })

  it('uses couple-inclusive names', () => {
    const titles = plan().elements.map((e) => e.title).join(' ')
    expect(titles).not.toMatch(/bride|groom|the dress/i)
  })

  it('works dates back from the wedding, clamping month ends', () => {
    expect(monthsBefore('2028-10-15', 12)).toBe('2027-10-15')
    expect(monthsBefore('2028-03-31', 1)).toBe('2028-02-29')
    expect(weddingDate(plan(), NORTH_SHORE)).toBe('2028-10-15')
    expect(weddingDate({ ...plan(), date: '2028-10-07' }, NORTH_SHORE)).toBe('2028-10-07')
  })

  it('shows the next date that still matters, and flags soon and late', () => {
    const photo = plan().elements.find((e) => e.id === 'photo')!
    expect(nextDate(photo, '2028-10-15', '2026-12-09')).toMatchObject({ kind: 'decide', date: '2027-10-15', soon: false, late: false })
    expect(nextDate(photo, '2028-10-15', '2027-10-01')).toMatchObject({ soon: true, days: 14 })
    expect(nextDate(photo, '2028-10-15', '2028-01-01')).toMatchObject({ late: true })
    expect(nextDate({ ...photo, status: 'decided' }, '2028-10-15', '2026-12-09')?.kind).toBe('order')
    expect(nextDate({ ...photo, status: 'booked' }, '2028-10-15', '2026-12-09')).toBeUndefined()
  })

  it('lays the open dates of visible elements out in order', () => {
    const t = timeline(plan(), NORTH_SHORE)
    expect(t[0].date <= t[t.length - 1].date).toBe(true)
    expect(t.some((d) => d.elementId === 'music')).toBe(false)
    expect(timeline(plan(), { ...NORTH_SHORE, timing: undefined })).toEqual([])
  })

  it('rolls costs up: estimated, committed and paid', () => {
    let p = plan()
    const before = totals(p)
    expect(before.committed).toBe(0)
    p = planReducer(p, { type: 'status', id: 'photo', status: 'booked' })
    p = planReducer(p, { type: 'update', id: 'photo', patch: { cost: { estimate: 4000, actual: 4200, paid: 1000 } } })
    const after = totals(p)
    expect(after.committed).toBe(4200)
    expect(after.paid).toBe(1000)
    expect(progress(p)).toEqual({ done: 1, total: 11 })
  })

  it('adds, renames, hides and removes only custom elements', () => {
    let p = planReducer(plan(), { type: 'add', id: 'c1', title: '  Our dog  ' })
    expect(p.elements.at(-1)).toMatchObject({ id: 'c1', title: 'Our dog', custom: true })
    p = planReducer(p, { type: 'update', id: 'outfit-1', patch: { title: 'The suit' } })
    expect(p.elements.find((e) => e.id === 'outfit-1')!.title).toBe('The suit')
    p = planReducer(p, { type: 'update', id: 'outfit-1', patch: { title: '' } })
    expect(p.elements.find((e) => e.id === 'outfit-1')!.title).toBe('The suit')
    p = planReducer(p, { type: 'hide', id: 'food', hidden: true })
    expect(p.elements.find((e) => e.id === 'food')!.hidden).toBe(true)
    expect(planReducer(p, { type: 'remove', id: 'food' }).elements).toHaveLength(13)
    expect(planReducer(p, { type: 'remove', id: 'c1' }).elements).toHaveLength(12)
  })

  it('edits steps and day-of details', () => {
    let p = planReducer(plan(), { type: 'step-toggle', id: 'rings', index: 0 })
    p = planReducer(p, { type: 'step-add', id: 'rings', text: 'Engrave them' })
    expect(p.elements.find((e) => e.id === 'rings')!.steps.map((s) => s.done)).toEqual([true, false, false, false])
    p = planReducer(p, { type: 'dayof-add', id: 'flowers', item: { at: 13 * 60, text: 'Mom picks up the bouquet' } })
    p = planReducer(p, { type: 'dayof-add', id: 'flowers', item: { at: 9 * 60, text: 'Florist opens' } })
    expect(p.elements.find((e) => e.id === 'flowers')!.dayOf.map((d) => d.at)).toEqual([540, 780])
  })

  it('merges the day from the light with day-of details', () => {
    const p = planReducer(plan(), { type: 'dayof-add', id: 'flowers', item: { at: 13 * 60, text: 'Mom picks up the bouquet' } })
    const show = runOfShow(p, NORTH_SHORE)
    const i = show.findIndex((s) => s.text === 'Mom picks up the bouquet')
    expect(show[i].element).toBe('Flowers')
    expect(show.some((s) => s.text === 'Vows')).toBe(true)
    expect(show.every((s, k) => k === 0 || show[k - 1].at <= s.at)).toBe(true)
  })

  it('revives saved plans safely', () => {
    const saved = JSON.parse(JSON.stringify(planReducer(plan(), { type: 'add', id: 'c1', title: 'Our dog' })))
    saved.elements[0].status = 'hacked'
    saved.elements[1].vendor = { name: 'A', link: 'javascript:alert(1)' }
    saved.elements[2].cost = { estimate: -5, actual: 100 }
    saved.elements.push({ id: 'not-a-template' })
    saved.date = '2028-02-30'
    const p: Plan = revivePlan(saved, NORTH_SHORE)
    expect(p.elements).toHaveLength(13)
    expect(p.elements[0].status).toBe('dreaming')
    expect(p.elements[1].vendor.link).toBe('')
    expect(p.elements[2].cost.actual).toBe(100)
    expect(p.elements[2].cost.estimate).toBeGreaterThanOrEqual(0)
    expect(p.date).toBeUndefined()
    expect(revivePlan('junk', NORTH_SHORE).elements).toHaveLength(12)
  })

  it('keeps only web links', () => {
    expect(safeLink('example.com/dress')).toBe('https://example.com/dress')
    expect(safeLink('javascript:alert(1)')).toBe('')
    expect(safeLink('http://x.test')).toBe('http://x.test/')
  })
})

describe('calendar export', () => {
  it('writes valid all-day events with escaped text and folded lines', () => {
    const p = plan()
    const events = datesToEvents(timeline(p, NORTH_SHORE), weddingDate(p, NORTH_SHORE), 'Split Rock Lighthouse; MN, USA')
    const ics = toIcs(events, new Date('2026-12-09T12:00:00Z'))
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART;VALUE=DATE:20281015')
    expect(ics).toContain('DTEND;VALUE=DATE:20281016')
    expect(ics).toContain('SUMMARY:Our wedding\\, Split Rock Lighthouse\\; MN\\, USA')
    expect(ics).toContain('DTSTAMP:20261209T120000Z')
    expect(ics.split('BEGIN:VEVENT')).toHaveLength(events.length + 1)
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })

  it('folds long multi-byte text without splitting characters', () => {
    const ics = toIcs([{ uid: 'x', date: '2028-10-15', summary: 'é'.repeat(80) }], new Date('2026-12-09T00:00:00Z'))
    const unfolded = ics.replace(/\r\n /g, '')
    expect(unfolded).toContain('SUMMARY:' + 'é'.repeat(80))
  })
})
