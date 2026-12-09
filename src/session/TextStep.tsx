import type { Answers } from '../domain/types'
import type { Step } from '../domain/session'

interface Props {
  step: Step
  answers: Answers
  onChange: (patch: Partial<Answers>) => void
}

/** Free text: the motif description, or the couple's own closing line. */
export function TextStep({ step, answers, onChange }: Props) {
  const isMotif = step.id === 'motif-text'
  const value = isMotif ? (answers.motif?.description ?? '') : (answers.line ?? '')
  const id = `field-${step.id}`
  return (
    <div className="field">
      <label htmlFor={id}>{isMotif ? 'In a few words' : 'Your line'}</label>
      <input
        id={id}
        className={isMotif ? 'input' : 'input input-serif'}
        value={value}
        maxLength={isMotif ? 140 : 90}
        placeholder={isMotif ? 'Opal, white at the center, wrapped in black' : 'Let it storm. We were built for weather.'}
        onChange={(e) =>
          onChange(
            isMotif
              ? { motif: { kind: answers.motif?.kind ?? 'words', description: e.target.value } }
              : { line: e.target.value },
          )
        }
      />
    </div>
  )
}
