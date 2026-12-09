import { estimate, formatRange, formatThousands, TRIMS } from '../domain/estimate'
import type { Place } from '../domain/places'
import type { Answers, BudgetFeedback } from '../domain/types'

interface Props {
  answers: Answers
  place: Place
  onChange: (patch: Partial<Answers>) => void
}

const FEEDBACK: { value: BudgetFeedback; label: string }[] = [
  { value: 'too-high', label: 'Too high' },
  { value: 'about-right', label: 'About right' },
  { value: 'more', label: 'We can do more' },
]

const UPGRADES = [
  'A videographer, or a short film of the day',
  'Two more nights, so the trip is a honeymoon too',
  'Hair and makeup for everyone in the wedding party',
  'A private dinner with a set menu',
]

/** Shows the estimate and lets the couple say whether it's off. Their answer becomes their budget. */
export function EstimateBlock({ answers, place, onChange }: Props) {
  const trims = answers.budget?.trims ?? []
  const current = estimate(answers, place, trims)
  const feedback = answers.budget?.feedback
  const setBudget = (next: { feedback: BudgetFeedback; trims: readonly string[] }) => {
    const e = estimate(answers, place, next.trims)
    onChange({ budget: { ...next, accepted: { low: e.low, high: e.high } } })
  }

  return (
    <section className="estimate" aria-labelledby="estimate-title">
      <div className="row between">
        <h2 id="estimate-title" className="estimate-title">
          Our estimate for this board
        </h2>
        <strong className="estimate-range" aria-live="polite">
          {formatRange(current.low, current.high)}
        </strong>
      </div>
      <p className="small">Does that feel right?</p>
      <div className="estimate-choices" role="group" aria-label="Does the estimate feel right?">
        {FEEDBACK.map((f) => (
          <button
            key={f.value}
            type="button"
            className="btn btn-ghost"
            aria-pressed={feedback === f.value}
            onClick={() => setBudget({ feedback: f.value, trims })}
          >
            {f.label}
          </button>
        ))}
      </div>
      {feedback === 'too-high' ? (
        <fieldset className="trims">
          <legend className="small">Where you could save. Each one updates the estimate.</legend>
          {TRIMS.map((t) => {
            const on = trims.includes(t.id)
            const saving = estimate(answers, place, trims.filter((x) => x !== t.id)).high - estimate(answers, place, [...trims.filter((x) => x !== t.id), t.id]).high
            return (
              <label key={t.id} className="trim">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => setBudget({ feedback: 'too-high', trims: on ? trims.filter((x) => x !== t.id) : [...trims, t.id] })}
                />
                <span>
                  <strong>{t.label}</strong>
                  <span className="small">
                    {' '}
                    {saving >= 50 ? `Saves up to ${formatThousands(saving)}.` : 'Small saving here.'} {t.detail}
                  </span>
                </span>
              </label>
            )
          })}
        </fieldset>
      ) : null}
      {feedback === 'about-right' ? <p className="small">Saved as your budget. We'll track against it as you plan.</p> : null}
      {feedback === 'more' ? (
        <div className="small">
          <p>Some ways to make more of it:</p>
          <ul>
            {UPGRADES.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <details className="small">
        <summary>How we worked this out</summary>
        <ul className="lines">
          {current.lines.map((l) => (
            <li key={l.id} className="row between">
              <span>{l.label}</span>
              <span>
                ${l.low.toLocaleString('en-US')} to ${l.high.toLocaleString('en-US')}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
