import { describe, expect, it } from 'vitest'
import { CHAPTERS, STEPS, isStepDone, readChoice, toggleChoice, writeChoice } from './session'

const step = (id: string) => {
  const found = STEPS.find((s) => s.id === id)
  if (!found) throw new Error(id)
  return found
}

describe('session definition', () => {
  it('has unique step ids and every chapter has at least two steps', () => {
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length)
    for (const chapter of CHAPTERS) expect(STEPS.filter((s) => s.chapter === chapter.id).length, chapter.id).toBeGreaterThanOrEqual(2)
  })

  it('keeps chapters in order', () => {
    const order = STEPS.map((s) => CHAPTERS.findIndex((c) => c.id === s.chapter))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('gives every chip step a field and options', () => {
    for (const s of STEPS.filter((s) => s.kind === 'single' || s.kind === 'multi')) {
      expect(s.field, s.id).toBeDefined()
      expect(s.options?.length, s.id).toBeGreaterThan(1)
    }
  })

  it('never asks a budget question', () => {
    expect(STEPS.some((s) => /budget|afford|spend/i.test(s.title + (s.help ?? '')))).toBe(false)
  })
})

describe('choices', () => {
  it('reads and writes the motif kind without losing the description', () => {
    const answers = { motif: { kind: 'place' as const, description: 'Split Rock' } }
    expect(readChoice('motifKind', answers)).toEqual(['place'])
    expect(writeChoice('motifKind', answers, ['ring'])).toEqual({ motif: { kind: 'ring', description: 'Split Rock' } })
  })

  it('replaces the value on single steps', () => {
    expect(toggleChoice(step('distance'), ['close'], 'fly')).toEqual(['fly'])
  })

  it('caps multi steps at their maximum by dropping the oldest pick', () => {
    expect(toggleChoice(step('words'), ['wild', 'moody', 'tender'], 'free')).toEqual(['moody', 'tender', 'free'])
    expect(toggleChoice(step('words'), ['wild', 'moody'], 'wild')).toEqual(['moody'])
  })

  it('treats "Just us two" as excluding everyone else', () => {
    expect(toggleChoice(step('guests'), ['kids', 'parent'], 'just-us')).toEqual(['just-us'])
    expect(toggleChoice(step('guests'), ['just-us'], 'kids')).toEqual(['kids'])
  })
})

describe('isStepDone', () => {
  it('needs an answer on required steps', () => {
    expect(isStepDone(step('motif-kind'), {})).toBe(false)
    expect(isStepDone(step('motif-kind'), { motif: { kind: 'ring', description: '' } })).toBe(true)
    expect(isStepDone(step('motif-text'), { motif: { kind: 'ring', description: '  ' } })).toBe(false)
    expect(isStepDone(step('timing'), { timing: { planA: { year: 2028, month: 10 } } })).toBe(true)
  })

  it('never blocks on optional steps', () => {
    expect(isStepDone(step('people'), {})).toBe(true)
    expect(isStepDone(step('line'), {})).toBe(true)
  })
})
