import { describe, expect, it } from 'vitest'
import { addMonths, deadlinesFor, monthsBetween } from './deadlines'

describe('addMonths', () => {
  it('crosses year boundaries both ways', () => {
    expect(addMonths({ year: 2028, month: 10 }, -12)).toEqual({ year: 2027, month: 10 })
    expect(addMonths({ year: 2028, month: 2 }, -2)).toEqual({ year: 2027, month: 12 })
    expect(addMonths({ year: 2027, month: 12 }, 1)).toEqual({ year: 2028, month: 1 })
  })
})

describe('monthsBetween', () => {
  it('counts months from one to the other', () => {
    expect(monthsBetween({ year: 2026, month: 12 }, { year: 2028, month: 10 })).toBe(22)
    expect(monthsBetween({ year: 2028, month: 10 }, { year: 2026, month: 12 })).toBe(-22)
  })
})

describe('deadlinesFor', () => {
  const october2028 = { year: 2028, month: 10 }

  it('matches the mocks for an October 2028 wedding', () => {
    const list = deadlinesFor(october2028, { year: 2026, month: 12 })
    const byTask = Object.fromEntries(list.map((d) => [d.task, d.by]))
    expect(byTask['Book the photographer']).toEqual({ year: 2027, month: 10 })
    expect(byTask['Order the outfits']).toEqual({ year: 2028, month: 2 })
  })

  it('lists the earliest deadline first', () => {
    const list = deadlinesFor(october2028, { year: 2026, month: 12 })
    for (let i = 1; i < list.length; i++) expect(monthsBetween(list[i - 1].by, list[i].by)).toBeGreaterThanOrEqual(0)
  })

  it('flags deadlines that have already arrived for a short engagement', () => {
    const list = deadlinesFor({ year: 2027, month: 3 }, { year: 2026, month: 12 })
    expect(list.find((d) => d.task === 'Book the photographer')?.tight).toBe(true)
    expect(list.find((d) => d.task === 'Final timeline with the photographer')?.tight).toBe(false)
  })
})
