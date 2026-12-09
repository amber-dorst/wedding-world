import { track } from '../analytics/analytics'
import { type FormEvent, useId, useState } from 'react'
import { datesToEvents, toIcs } from '../domain/ics'
import { type Plan, type PlanAction, nextDate, progress, timeline, totals, weddingDate } from '../domain/plan'
import { getPlace } from '../domain/places'
import { runOfShow } from '../domain/runOfShow'
import { formatClock } from '../domain/sun'
import type { Answers } from '../domain/types'
import { describeNext, formatDate, formatMoney, today } from './format'

export type PlanView = 'elements' | 'timeline' | 'day'

interface Props {
  plan: Plan
  answers: Answers
  apply: (action: PlanAction) => void
  view: PlanView
  onView: (view: PlanView) => void
  onOpen: (id: string) => void
  onBack: () => void
  /** For tests. */
  now?: Date
}

const VIEWS: { id: PlanView; label: string }[] = [
  { id: 'elements', label: 'Elements' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'day', label: 'The day' },
]

const STATUS_LABEL = { dreaming: 'Dreaming', decided: 'Decided', booked: 'Booked', done: 'Done' } as const

/** The board as a plan: every element with its state and next date, a timeline, and the day itself. */
export function PlanScreen({ plan, answers, apply, view, onView, onOpen, onBack, now: fixedNow }: Props) {
  const [now] = useState(() => fixedNow ?? new Date())
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  const wedding = weddingDate(plan, answers)
  const t = totals(plan)
  const p = progress(plan)
  const dateId = useId()
  const addId = useId()
  const [newTitle, setNewTitle] = useState('')
  const todayIso = today(now)

  function add(event: FormEvent) {
    event.preventDefault()
    if (!newTitle.trim()) return
    apply({ type: 'add', id: `c-${crypto.randomUUID().slice(0, 8)}`, title: newTitle })
    setNewTitle('')
  }

  function exportCalendar() {
    track('Calendar exported')
    const ics = toIcs(datesToEvents(timeline(plan, answers), wedding, place?.name), new Date())
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'wedding-plan.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  const visible = plan.elements.filter((e) => !e.hidden)
  const hidden = plan.elements.filter((e) => e.hidden)

  return (
    <main className="screen plan">
      <p className="eyebrow">Our plan</p>
      <h1 className="display">{place?.name ?? 'Our wedding'}</h1>

      <dl className="totals" aria-label="Costs">
        <div>
          <dt>Estimated</dt>
          <dd>{formatMoney(t.estimated)}</dd>
        </div>
        <div>
          <dt>Committed</dt>
          <dd>{formatMoney(t.committed)}</dd>
        </div>
        <div>
          <dt>Paid</dt>
          <dd>{formatMoney(t.paid)}</dd>
        </div>
      </dl>
      <p className="small muted">
        {p.done} of {p.total} booked or done.
      </p>

      <div className="field">
        <label htmlFor={dateId}>Our date</label>
        <input id={dateId} className="input" type="date" value={plan.date ?? ''} onChange={(e) => apply({ type: 'date', date: e.target.value || undefined })} />
        <span className="small muted">
          {plan.date ? 'Every date below works back from this day.' : wedding ? `Until you pick a day we use ${formatDate(wedding)}.` : 'Pick a month in your session, or a day here.'}
        </span>
      </div>

      <div className="tabs" role="tablist" aria-label="Plan views">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className="tab" onClick={() => onView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>

      {view === 'elements' ? (
        <section role="tabpanel" aria-label="Elements" className="stack">
          <ul className="elements">
            {visible.map((el) => {
              const next = nextDate(el, wedding, todayIso)
              return (
                <li key={el.id}>
                  <button type="button" className={`element element-${el.status}`} onClick={() => onOpen(el.id)}>
                    <span className="element-status">{STATUS_LABEL[el.status]}</span>
                    <strong className="element-title">{el.title}</strong>
                    {next ? <span className={next.soon || next.late ? 'element-date element-date-soon' : 'element-date'}>{describeNext(next)}</span> : null}
                  </button>
                </li>
              )
            })}
          </ul>
          {hidden.length ? (
            <div className="card stack">
              <h2 className="label">Hidden</h2>
              {hidden.map((el) => (
                <div key={el.id} className="row hidden-row">
                  <span>{el.title}</span>
                  <button type="button" className="btn btn-secondary" aria-label={`Show ${el.title}`} onClick={() => apply({ type: 'hide', id: el.id, hidden: false })}>
                    Show
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <form className="field" onSubmit={add}>
            <label htmlFor={addId}>Add something of your own</label>
            <div className="row">
              <input id={addId} className="input grow" value={newTitle} maxLength={60} onChange={(e) => setNewTitle(e.target.value)} placeholder="For example: our dog's outfit" />
              <button type="submit" className="btn btn-secondary">
                Add
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {view === 'timeline' ? (
        <section role="tabpanel" aria-label="Timeline" className="stack">
          <TimelineList plan={plan} answers={answers} todayIso={todayIso} onOpen={onOpen} />
          <button type="button" className="btn btn-secondary" onClick={exportCalendar} disabled={!wedding}>
            Add these dates to our calendar
          </button>
          <p className="small muted">Downloads a calendar file that Apple, Google and Outlook calendars can open.</p>
        </section>
      ) : null}

      {view === 'day' ? (
        <section role="tabpanel" aria-label="The day" className="stack">
          <RunOfShow plan={plan} answers={answers} />
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            Print for whoever is coordinating
          </button>
        </section>
      ) : null}

      <button type="button" className="btn-link" onClick={onBack}>
        Back to our board
      </button>
    </main>
  )
}

function TimelineList({ plan, answers, todayIso, onOpen }: { plan: Plan; answers: Answers; todayIso: string; onOpen: (id: string) => void }) {
  const dates = timeline(plan, answers)
  if (!dates.length) return <p className="small">Pick a month or a day and every element gets its dates.</p>
  const firstFuture = dates.findIndex((d) => d.date >= todayIso)
  const markerAt = firstFuture === -1 ? dates.length : firstFuture
  const rows = dates.map((d) => (
    <li key={`${d.elementId}-${d.kind}`} className={d.date < todayIso ? 'tl-row tl-past' : 'tl-row'}>
      <span className="tl-date">{formatDate(d.date)}</span>
      <button type="button" className="btn-link" onClick={() => onOpen(d.elementId)}>
        {d.kind === 'decide' ? 'Decide' : 'Book or order'}: {d.title}
      </button>
    </li>
  ))
  rows.splice(
    markerAt,
    0,
    <li key="today" className="tl-today" aria-label="Today">
      Today
    </li>,
  )
  return <ol className="timeline">{rows}</ol>
}

function RunOfShow({ plan, answers }: { plan: Plan; answers: Answers }) {
  const items = runOfShow(plan, answers)
  if (!items.length) return <p className="small">Add a month and a time of day, or day-of details on any element.</p>
  return (
    <ol className="dayplan run-of-show">
      {items.map((item, i) => (
        <li key={i} className={item.light ? 'dayplan-light' : undefined}>
          <span className="dayplan-time">{formatClock(item.at)}</span>
          <span>
            {item.text}
            {item.element ? <span className="small muted"> ({item.element})</span> : null}
          </span>
        </li>
      ))}
    </ol>
  )
}
