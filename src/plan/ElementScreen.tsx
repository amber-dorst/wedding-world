import { track } from '../analytics/analytics'
import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { type Plan, type PlanAction, STATUSES, elementDates, nextDate, safeLink, weddingDate } from '../domain/plan'
import { formatClock } from '../domain/sun'
import type { Answers } from '../domain/types'
import { describeNext, formatDate, fromTimeInput, today } from './format'

interface Props {
  plan: Plan
  answers: Answers
  id: string
  apply: (action: PlanAction) => void
  onBack: () => void
  now?: Date
}

function money(value: string): number | undefined {
  const n = Number(value.replace(/[$,\s]/g, ''))
  return value.trim() && Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined
}

/** One element's card: everything about that piece of the wedding in one place. */
export function ElementScreen({ plan, answers, id, apply, onBack, now: fixedNow }: Props) {
  const [now] = useState(() => fixedNow ?? new Date())
  const el = plan.elements.find((e) => e.id === id)
  const [step, setStep] = useState('')
  const [dayText, setDayText] = useState('')
  const [dayTime, setDayTime] = useState('')
  const ids = { title: useId(), notes: useId(), vendor: useId(), contact: useId(), link: useId(), est: useId(), act: useId(), paid: useId(), help: useId(), step: useId(), dayT: useId(), dayX: useId(), decide: useId(), order: useId() }

  if (!el) {
    return (
      <main className="screen">
        <h1 className="display">That element is not on this plan.</h1>
        <button type="button" className="btn btn-primary" onClick={onBack}>
          Back to the plan
        </button>
      </main>
    )
  }

  const wedding = weddingDate(plan, answers)
  const next = nextDate(el, wedding, today(now))
  const [decide, order] = wedding ? elementDates(el, wedding) : []
  const update = (patch: Extract<PlanAction, { type: 'update' }>['patch']) => apply({ type: 'update', id: el.id, patch })
  const link = safeLink(el.vendor.link)

  function addStep(event: FormEvent) {
    event.preventDefault()
    apply({ type: 'step-add', id: el!.id, text: step })
    setStep('')
  }

  function addDayOf(event: FormEvent) {
    event.preventDefault()
    const at = fromTimeInput(dayTime)
    if (at === undefined || !dayText.trim()) return
    apply({ type: 'dayof-add', id: el!.id, item: { at, text: dayText } })
    setDayText('')
  }

  return (
    <main className="screen element-screen">
      <button type="button" className="btn-link" onClick={onBack}>
        Back to the plan
      </button>
      <div className="field">
        <label htmlFor={ids.title} className="label">
          Name
        </label>
        <input id={ids.title} className="input input-serif" value={el.title} maxLength={60} onChange={(e) => update({ title: e.target.value })} />
        <span className="small muted">{el.about}</span>
      </div>

      <div className="status-picker" role="group" aria-label="Where it stands">
        {STATUSES.map((s) => (
          <button key={s.value} type="button" className="chip" aria-pressed={el.status === s.value} onClick={() => {
              if (s.value === 'booked' && el.status !== 'booked') track('Element booked', { element: el.custom ? 'custom' : el.id })
              apply({ type: 'status', id: el.id, status: s.value })
            }}>
            {s.label}
          </button>
        ))}
      </div>

      <Section title="Dates">
        {wedding && decide && order ? (
          <>
            {next ? <p className={next.soon || next.late ? 'warn' : undefined}>{describeNext(next)}</p> : <p>Nothing due. Nice.</p>}
            {next?.late ? <p className="small">{el.rush}</p> : null}
            <div className="row">
              <div className="field grow">
                <label htmlFor={ids.decide}>Decide, months before</label>
                <input id={ids.decide} className="input" type="number" min={0} max={24} value={el.lead.decide} onChange={(e) => update({ lead: { ...el.lead, decide: clampMonths(e.target.value, el.lead.decide) } })} />
                <span className="small muted">{formatDate(decide.date)}</span>
              </div>
              <div className="field grow">
                <label htmlFor={ids.order}>Book, months before</label>
                <input id={ids.order} className="input" type="number" min={0} max={24} value={el.lead.order} onChange={(e) => update({ lead: { ...el.lead, order: clampMonths(e.target.value, el.lead.order) } })} />
                <span className="small muted">{formatDate(order.date)}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="small">Pick a month or a day on the plan and this element gets its dates.</p>
        )}
      </Section>

      <Section title="Steps">
        <ul className="steps">
          {el.steps.map((s, i) => (
            <li key={`${i}-${s.text}`} className="row">
              <label className="check grow">
                <input type="checkbox" checked={s.done} onChange={() => apply({ type: 'step-toggle', id: el.id, index: i })} />
                <span className={s.done ? 'done' : undefined}>{s.text}</span>
              </label>
              <button type="button" className="btn-link" aria-label={`Remove step: ${s.text}`} onClick={() => apply({ type: 'step-remove', id: el.id, index: i })}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <form className="row" onSubmit={addStep}>
          <label htmlFor={ids.step} className="visually-hidden">
            New step
          </label>
          <input id={ids.step} className="input grow" value={step} maxLength={120} placeholder="Add a step" onChange={(e) => setStep(e.target.value)} />
          <button type="submit" className="btn btn-secondary">
            Add
          </button>
        </form>
      </Section>

      <Section title="Vendor">
        <Field id={ids.vendor} label="Vendor name" value={el.vendor.name} onChange={(v) => update({ vendor: { ...el.vendor, name: v } })} />
        <Field id={ids.contact} label="Contact" value={el.vendor.contact} onChange={(v) => update({ vendor: { ...el.vendor, contact: v } })} />
        <Field id={ids.link} label="Link" value={el.vendor.link} onChange={(v) => update({ vendor: { ...el.vendor, link: v } })} />
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="small">
            Open the link
          </a>
        ) : null}
      </Section>

      <Section title="Cost">
        <div className="row">
          <MoneyField id={ids.est} label="Estimate" value={el.cost.estimate} onChange={(v) => update({ cost: { ...el.cost, estimate: v ?? 0 } })} />
          <MoneyField id={ids.act} label="Actual" value={el.cost.actual} onChange={(v) => update({ cost: { ...el.cost, actual: v } })} />
          <MoneyField id={ids.paid} label="Paid" value={el.cost.paid} onChange={(v) => update({ cost: { ...el.cost, paid: v } })} />
        </div>
      </Section>

      <Section title="Who is helping">
        <Field id={ids.help} label="Names, and how they help" value={el.helpers} onChange={(v) => update({ helpers: v })} />
      </Section>

      <Section title="Notes and picks">
        <label htmlFor={ids.notes} className="visually-hidden">
          Notes
        </label>
        <textarea id={ids.notes} className="input" rows={4} maxLength={2000} value={el.notes} onChange={(e) => update({ notes: e.target.value })} />
      </Section>

      <Section title="On the day">
        {el.dayOf.length ? (
          <ol className="dayplan">
            {el.dayOf.map((d, i) => (
              <li key={`${d.at}-${i}`}>
                <span className="dayplan-time">{formatClock(d.at)}</span>
                <span className="row">
                  <span className="grow">{d.text}</span>
                  <button type="button" className="btn-link" aria-label={`Remove: ${d.text}`} onClick={() => apply({ type: 'dayof-remove', id: el.id, index: i })}>
                    Remove
                  </button>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="small muted">Pickup times, who brings what, where to stand. These go into the run of show.</p>
        )}
        <form className="dayof-form" onSubmit={addDayOf}>
          <label htmlFor={ids.dayT} className="visually-hidden">
            Time
          </label>
          <input id={ids.dayT} className="input" type="time" value={dayTime} onChange={(e) => setDayTime(e.target.value)} />
          <label htmlFor={ids.dayX} className="visually-hidden">
            What happens
          </label>
          <input id={ids.dayX} className="input grow" value={dayText} maxLength={160} placeholder="What happens" onChange={(e) => setDayText(e.target.value)} />
          <button type="submit" className="btn btn-secondary">
            Add
          </button>
        </form>
      </Section>

      {el.custom ? (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            apply({ type: 'remove', id: el.id })
            onBack()
          }}
        >
          Remove {el.title}
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            apply({ type: 'hide', id: el.id, hidden: true })
            onBack()
          }}
        >
          Hide {el.title} from our plan
        </button>
      )}
    </main>
  )
}

function clampMonths(value: string, fallback: number): number {
  const n = Number(value)
  return Number.isInteger(n) && n >= 0 && n <= 24 ? n : fallback
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card stack">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  )
}

function Field({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" value={value} maxLength={500} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function MoneyField({ id, label, value, onChange }: { id: string; label: string; value: number | undefined; onChange: (v: number | undefined) => void }) {
  return (
    <div className="field grow">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" inputMode="numeric" value={value ?? ''} onChange={(e) => onChange(money(e.target.value))} />
    </div>
  )
}
