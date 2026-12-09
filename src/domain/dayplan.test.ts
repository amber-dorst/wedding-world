import { describe, expect, it } from 'vitest'
import type { Answers } from './types'
import { planDay } from './dayplan'

const base: Answers = {
  guests: ['kids', 'parent'],
  timing: { planA: { year: 2028, month: 10 } },
  placeId: 'split-rock',
  timeOfDay: 'golden-hour',
}

describe('planDay', () => {
  it('needs a place, a month and a time of day', () => {
    expect(planDay({})).toBeUndefined()
    expect(planDay({ ...base, timeOfDay: undefined })).toBeUndefined()
  })

  it('puts golden-hour vows about two hours before sunset, in time order', () => {
    const plan = planDay(base)!
    const vows = plan.items.find((i) => i.label === 'Vows')!
    expect(plan.sunset - vows.at).toBeGreaterThanOrEqual(100)
    expect(plan.sunset - vows.at).toBeLessThanOrEqual(120)
    expect(plan.items.map((i) => i.at)).toEqual([...plan.items.map((i) => i.at)].sort((a, b) => a - b))
    expect(plan.items.some((i) => i.label.startsWith('Family photos'))).toBe(true)
  })

  it('holds after-dark vows after sunset', () => {
    const plan = planDay({ ...base, timeOfDay: 'after-dark' })!
    expect(plan.items.find((i) => i.label === 'Vows')!.at).toBeGreaterThan(plan.sunset)
  })
})
