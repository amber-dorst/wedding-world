import type { Dispatch, ReactNode } from 'react'
import { buildBoard } from '../domain/board'
import { CHAPTERS, STEPS, chapterIndex, isStepDone, stepCopy, type Step } from '../domain/session'
import type { SessionAction, SessionState } from '../domain/sessionState'
import type { Answers } from '../domain/types'
import { LiveBoard } from '../ui/LiveBoard'
import { ChoiceStep } from './ChoiceStep'
import { TextStep } from './TextStep'

export interface StepBodyProps {
  step: Step
  answers: Answers
  onChange: (patch: Partial<Answers>) => void
}

/** Renderers for the richer step kinds, supplied by the app so this screen stays small. */
export type StepRenderers = Partial<Record<Step['kind'], (props: StepBodyProps) => ReactNode>>

interface Props {
  state: SessionState
  dispatch: Dispatch<SessionAction>
  renderers?: StepRenderers
  onExit?: () => void
}

export function SessionScreen({ state, dispatch, renderers = {}, onExit }: Props) {
  const step = STEPS[state.stepIndex]
  const chapter = chapterIndex(step.chapter)
  const board = buildBoard(state.answers)
  const done = isStepDone(step, state.answers)
  const isLast = state.stepIndex === STEPS.length - 1
  const onChange = (patch: Partial<Answers>) => dispatch({ type: 'set', patch })
  const props: StepBodyProps = { step, answers: state.answers, onChange }

  let body: ReactNode
  if (step.kind === 'single' || step.kind === 'multi') body = <ChoiceStep {...props} />
  else if (step.kind === 'text') body = <TextStep {...props} />
  else body = renderers[step.kind]?.(props) ?? <p className="muted">This part of the session is on its way.</p>

  const copy = stepCopy(step, state.answers)
  return (
    <main className="screen">
      <div className="topline">
        <span>
          Chapter {chapter + 1} of {CHAPTERS.length} · {CHAPTERS[chapter].name}
        </span>
        <span>
          Step {state.stepIndex + 1} of {STEPS.length}
        </span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label="Session progress"
        aria-valuemin={0}
        aria-valuemax={STEPS.length}
        aria-valuenow={state.stepIndex + 1}
      >
        <span style={{ width: `${((state.stepIndex + 1) / STEPS.length) * 100}%` }} />
      </div>
      <LiveBoard answers={state.answers} board={board} />
      <h1 className="step-title">{copy.title}</h1>
      {copy.help ? <p className="muted">{copy.help}</p> : null}
      {body}
      <div className="spacer" />
      <nav className="nav" aria-label="Session">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => (state.stepIndex === 0 ? onExit?.() : dispatch({ type: 'back' }))}
        >
          Back
        </button>
        <button type="button" className="btn btn-primary" disabled={!done} onClick={() => dispatch({ type: 'next' })}>
          {isLast ? 'See our board' : step.optional && !hasAnswer(step, state.answers) ? 'Skip for now' : 'Next'}
        </button>
      </nav>
    </main>
  )
}

function hasAnswer(step: Step, answers: Answers): boolean {
  switch (step.kind) {
    case 'people':
      return (answers.people?.length ?? 0) > 0
    case 'rituals':
      return (answers.rituals?.length ?? 0) > 0
    case 'text':
      return Boolean(answers.line?.trim())
    case 'tension':
      return Object.keys(answers.tensions ?? {}).length > (step.tensionIndex ?? 0)
    default:
      return true
  }
}
