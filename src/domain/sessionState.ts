import { sanitizeAnswers } from './validate'
import type { Answers } from './types'
import { STEPS, isStepDone } from './session'

export interface SessionState {
  version: 1
  stepIndex: number
  answers: Answers
  /** True once the couple has passed the last step. */
  finished: boolean
}

export type SessionAction =
  | { type: 'set'; patch: Partial<Answers> }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'goto'; index: number }
  | { type: 'reset' }

export const initialSession: SessionState = { version: 1, stepIndex: 0, answers: {}, finished: false }

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'set':
      return { ...state, answers: { ...state.answers, ...action.patch } }
    case 'next': {
      const step = STEPS[state.stepIndex]
      if (!isStepDone(step, state.answers)) return state
      if (state.stepIndex === STEPS.length - 1) return { ...state, finished: true }
      return { ...state, stepIndex: state.stepIndex + 1 }
    }
    case 'back':
      return { ...state, stepIndex: Math.max(0, state.stepIndex - 1), finished: false }
    case 'goto': {
      // Only allow jumping back, or forward over steps that are already done.
      const target = Math.min(Math.max(0, action.index), STEPS.length - 1)
      for (let i = state.stepIndex; i < target; i++) if (!isStepDone(STEPS[i], state.answers)) return state
      return { ...state, stepIndex: target, finished: false }
    }
    case 'reset':
      return initialSession
  }
}

/** Accepts saved state only if it has the shape we expect; anything else starts fresh. */
export function reviveSession(raw: unknown): SessionState {
  if (typeof raw !== 'object' || raw === null) return initialSession
  const value = raw as Partial<SessionState>
  if (value.version !== 1 || typeof value.stepIndex !== 'number' || typeof value.answers !== 'object' || value.answers === null) {
    return initialSession
  }
  const stepIndex = Math.min(Math.max(0, Math.floor(value.stepIndex)), STEPS.length - 1)
  return { version: 1, stepIndex, answers: sanitizeAnswers(value.answers), finished: value.finished === true }
}
