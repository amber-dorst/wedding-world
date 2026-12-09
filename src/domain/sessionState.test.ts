import { describe, expect, it } from 'vitest'
import { STEPS } from './session'
import { initialSession, reviveSession, sessionReducer } from './sessionState'

describe('sessionReducer', () => {
  it('will not move past a required step with no answer', () => {
    expect(sessionReducer(initialSession, { type: 'next' })).toBe(initialSession)
  })

  it('moves forward once answered, and back', () => {
    let s = sessionReducer(initialSession, { type: 'set', patch: { motif: { kind: 'ring', description: '' } } })
    s = sessionReducer(s, { type: 'next' })
    expect(s.stepIndex).toBe(1)
    s = sessionReducer(s, { type: 'back' })
    expect(s.stepIndex).toBe(0)
    expect(sessionReducer(s, { type: 'back' }).stepIndex).toBe(0)
  })

  it('merges answer patches', () => {
    let s = sessionReducer(initialSession, { type: 'set', patch: { words: ['wild'] } })
    s = sessionReducer(s, { type: 'set', patch: { line: 'Simul, tempestas sumus.' } })
    expect(s.answers).toEqual({ words: ['wild'], line: 'Simul, tempestas sumus.' })
  })

  it('finishes after the last step', () => {
    const last = { ...initialSession, stepIndex: STEPS.length - 1 }
    expect(sessionReducer(last, { type: 'next' }).finished).toBe(true)
  })

  it('only jumps forward over finished steps', () => {
    expect(sessionReducer(initialSession, { type: 'goto', index: 5 }).stepIndex).toBe(0)
    const at3 = { ...initialSession, stepIndex: 3 }
    expect(sessionReducer(at3, { type: 'goto', index: 1 }).stepIndex).toBe(1)
  })

  it('resets', () => {
    expect(sessionReducer({ ...initialSession, stepIndex: 4 }, { type: 'reset' })).toBe(initialSession)
  })
})

describe('reviveSession', () => {
  it('starts fresh on anything unexpected', () => {
    expect(reviveSession(null)).toBe(initialSession)
    expect(reviveSession({ version: 2, stepIndex: 1, answers: {} })).toBe(initialSession)
    expect(reviveSession('nonsense')).toBe(initialSession)
  })

  it('keeps a valid session and clamps the step', () => {
    const revived = reviveSession({ version: 1, stepIndex: 999, answers: { line: 'x' }, finished: false })
    expect(revived.stepIndex).toBe(STEPS.length - 1)
    expect(revived.answers).toEqual({ line: 'x' })
  })
})
