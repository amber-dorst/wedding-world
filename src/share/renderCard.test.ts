import { describe, expect, it } from 'vitest'
import { wrapLines } from './renderCard'

const measure = (s: string) => s.length * 10

describe('wrapLines', () => {
  it('wraps on word boundaries', () => {
    expect(wrapLines('one two three four', 100, measure, 3)).toEqual(['one two', 'three four'])
  })
  it('ends with an ellipsis when it runs out of lines', () => {
    const lines = wrapLines('one two three four five six', 90, measure, 2)
    expect(lines).toHaveLength(2)
    expect(lines[1].endsWith('…')).toBe(true)
    expect(measure(lines[1])).toBeLessThanOrEqual(90)
  })
  it('cuts a single word that is too long', () => {
    expect(wrapLines('extraordinarily', 50, measure, 1)[0].endsWith('…')).toBe(true)
  })
})
