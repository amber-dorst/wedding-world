import { beforeEach, describe, expect, it } from 'vitest'
import { initialSession } from '../domain/sessionState'
import { SESSION_KEY, clearSession, loadSession, saveSession } from './storage'

describe('session storage', () => {
  beforeEach(() => localStorage.clear())

  it('round-trips a session', () => {
    const state = { ...initialSession, stepIndex: 2, answers: { words: ['wild'] } }
    saveSession(state)
    expect(loadSession()).toEqual(state)
  })

  it('survives corrupt data', () => {
    localStorage.setItem(SESSION_KEY, '{not json')
    expect(loadSession()).toBe(initialSession)
  })

  it('clears', () => {
    saveSession({ ...initialSession, stepIndex: 2 })
    clearSession()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  it('does not throw when storage is unavailable', () => {
    const broken = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('full') } } as unknown as Storage
    expect(loadSession(broken)).toBe(initialSession)
    expect(() => saveSession(initialSession, broken)).not.toThrow()
  })
})
