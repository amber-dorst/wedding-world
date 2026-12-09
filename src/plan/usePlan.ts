import { type Dispatch, useCallback, useMemo } from 'react'
import { type Plan, type PlanAction, planReducer, revivePlan } from '../domain/plan'
import type { SessionAction, SessionState } from '../domain/sessionState'

/** The plan for the open board, revived from the session and changed through planReducer. */
export function usePlan(state: SessionState, dispatch: Dispatch<SessionAction>): [Plan, (action: PlanAction) => void] {
  const plan = useMemo(() => revivePlan(state.plan, state.answers), [state.plan, state.answers])
  const apply = useCallback((action: PlanAction) => dispatch({ type: 'plan', plan: planReducer(plan, action) }), [plan, dispatch])
  return [plan, apply]
}
