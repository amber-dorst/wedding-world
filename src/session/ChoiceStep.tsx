import type { Answers } from '../domain/types'
import { readChoice, toggleChoice, writeChoice, type Step } from '../domain/session'

interface Props {
  step: Step
  answers: Answers
  onChange: (patch: Partial<Answers>) => void
}

/** Chips for single and multiple choice steps. Each chip is a toggle button. */
export function ChoiceStep({ step, answers, onChange }: Props) {
  if (!step.field || !step.options) return null
  const field = step.field
  const current = readChoice(field, answers)
  return (
    <div className="chips" role="group" aria-label={step.title}>
      {step.options.map((option) => {
        const pressed = current.includes(option.value)
        return (
          <button
            key={option.value}
            type="button"
            className="chip"
            aria-pressed={pressed}
            onClick={() => onChange(writeChoice(field, answers, toggleChoice(step, current, option.value)))}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
