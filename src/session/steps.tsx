import { useEffect, useState } from 'react'
import { DayPlanList } from '../board/DayPlanList'
import { planDay } from '../domain/dayplan'
import { deadlinesFor } from '../domain/deadlines'
import { useDesigner } from '../designer/useDesigner'
import { SWATCH_LIBRARY, suggestPalette, suggestPeople } from '../domain/engine'
import { formatRange } from '../domain/estimate'
import { suggestRituals } from '../domain/rituals'
import { generateTensions, outfitLines } from '../domain/tensions'
import { OUTFITS } from '../domain/session'
import { MONTHS, formatMonth, thisMonth } from '../domain/months'
import type { OutfitId, Person, YearMonth } from '../domain/types'
import { getWorld } from '../domain/worlds'
import type { StepBodyProps } from './SessionScreen'

export function PaletteStep({ answers, onChange }: StepBodyProps) {
  const suggestion = suggestPalette(answers)
  const palette = answers.palette?.length ? answers.palette : suggestion.palette
  const [selected, setSelected] = useState<number | null>(null)

  // Seed the palette the first time this step is shown, so the board fills in straight away.
  useEffect(() => {
    if (!answers.palette?.length) onChange({ palette: suggestion.palette })
    // Runs once when the step mounts; later changes are the couple's own.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const alternatives = SWATCH_LIBRARY.filter((s) => !palette.some((p) => p.hex === s.hex)).slice(0, 12)
  return (
    <div className="stack">
      {suggestion.fromWords > 0 && sameColours(palette, suggestion.palette) ? (
        <p className="muted small">
          {suggestion.fromWords === 1 ? 'One colour' : `${suggestion.fromWords} colours`} came from your own words.
        </p>
      ) : null}
      <div className="swatches" role="group" aria-label="Your palette. Choose a colour to swap it.">
        {palette.map((s, i) => (
          <button
            key={`${s.hex}-${i}`}
            type="button"
            className="swatch"
            aria-pressed={selected === i}
            aria-label={`${s.name}${selected === i ? ', chosen to swap' : ''}`}
            style={{ background: s.hex }}
            onClick={() => setSelected(selected === i ? null : i)}
          />
        ))}
      </div>
      <div className="swatch-names" aria-hidden="true">
        {palette.map((s, i) => (
          <span key={`${s.hex}-${i}`}>{s.name}</span>
        ))}
      </div>
      {selected !== null ? (
        <div className="stack">
          <span className="label">Swap {palette[selected].name} for</span>
          <div className="dots" role="group" aria-label="Other colours">
            {alternatives.map((s) => (
              <button
                key={s.hex}
                type="button"
                className="dot"
                aria-label={s.name}
                style={{ background: s.hex }}
                onClick={() => {
                  const next = palette.map((p, i) => (i === selected ? s : p))
                  onChange({ palette: next })
                  setSelected(null)
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="muted small">Tap a colour to swap it.</p>
      )}
    </div>
  )
}

function sameColours(a: readonly { hex: string }[], b: readonly { hex: string }[]): boolean {
  return a.length === b.length && a.every((s, i) => s.hex === b[i].hex)
}

export function PeopleStep({ answers, onChange }: StepBodyProps) {
  const people: readonly Person[] = answers.people ?? suggestPeople(answers.guests ?? [])
  const update = (next: Person[]) => onChange({ people: next })
  if ((answers.guests ?? []).every((g) => g === 'just-us') && people.length === 0) {
    return <p className="muted">Just the two of you. Nothing to hand out, and that's lovely.</p>
  }
  return (
    <div className="stack">
      {people.map((person, i) => (
        <fieldset key={i} className="card person">
          <legend className="visually-hidden">Person {i + 1}</legend>
          <div className="field">
            <label htmlFor={`person-name-${i}`}>Name</label>
            <input
              id={`person-name-${i}`}
              className="input"
              value={person.name}
              placeholder="Their name"
              onChange={(e) => update(people.map((p, j) => (j === i ? { ...p, name: e.target.value } : p)))}
            />
          </div>
          <div className="field">
            <label htmlFor={`person-role-${i}`}>Their part</label>
            <input
              id={`person-role-${i}`}
              className="input"
              value={person.role}
              onChange={(e) => update(people.map((p, j) => (j === i ? { ...p, role: e.target.value } : p)))}
            />
          </div>
          <button type="button" className="btn-link" onClick={() => update(people.filter((_, j) => j !== i))}>
            Remove
          </button>
        </fieldset>
      ))}
      <button type="button" className="btn btn-secondary" onClick={() => update([...people, { name: '', role: '' }])}>
        Add someone
      </button>
    </div>
  )
}

export function TimingStep({ answers, onChange }: StepBodyProps) {
  const now = thisMonth()
  const planA = answers.timing?.planA
  const years = [0, 1, 2, 3, 4].map((d) => now.year + d)
  const set = (patch: Partial<{ planA: YearMonth; planB?: YearMonth }>) => {
    const base = answers.timing ?? { planA: { year: now.year + 1, month: now.month } }
    onChange({ timing: { ...base, ...patch } })
  }
  const deadlines = planA ? deadlinesFor(planA, now).slice(0, 3) : []
  return (
    <div className="stack">
      <MonthPicker label="Plan A" value={planA} onChange={(m) => set({ planA: m })} years={years} />
      {answers.timing?.planB ? (
        <>
          <MonthPicker label="Plan B" value={answers.timing.planB} onChange={(m) => set({ planB: m })} years={years} />
          <button type="button" className="btn-link" onClick={() => set({ planB: undefined })}>
            Remove Plan B
          </button>
        </>
      ) : answers.dateCertainty !== 'exact' && planA ? (
        <button type="button" className="btn btn-secondary" onClick={() => set({ planB: { year: planA.year + 1, month: planA.month } })}>
          Add a Plan B (a different season or year)
        </button>
      ) : null}
      {planA ? (
        <div className="card stack" aria-live="polite">
          <span className="label">What {formatMonth(planA)} means</span>
          {deadlines.map((d) => (
            <div key={d.task} className="row between small">
              <span>{d.task}</span>
              <strong className={d.tight ? 'warn' : undefined}>{d.tight ? 'Now' : `by ${formatMonth(d.by, true)}`}</strong>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function MonthPicker({ label, value, onChange, years }: { label: string; value?: YearMonth; onChange: (m: YearMonth) => void; years: number[] }) {
  const id = label.toLowerCase().replace(/\s/g, '-')
  const current = value ?? { year: years[1], month: 10 }
  return (
    <fieldset className="month-picker">
      <legend className="label">{label}</legend>
      <div className="row">
        <label className="visually-hidden" htmlFor={`${id}-month`}>
          {label} month
        </label>
        <select
          id={`${id}-month`}
          className="input"
          value={value ? current.month : ''}
          onChange={(e) => onChange({ ...current, month: Number(e.target.value) })}
        >
          {value ? null : <option value="">Month</option>}
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
        <label className="visually-hidden" htmlFor={`${id}-year`}>
          {label} year
        </label>
        <select
          id={`${id}-year`}
          className="input"
          value={value ? current.year : ''}
          onChange={(e) => onChange({ ...current, year: Number(e.target.value) })}
        >
          {value ? null : <option value="">Year</option>}
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}

export function WorldsStep({ answers, onChange }: StepBodyProps) {
  const { candidates: list, loading, source } = useDesigner(answers)
  return (
    <div className="stack">
      <p className="small muted" role="status" aria-live="polite">
        {loading ? 'Our designer is looking for better fits...' : source === 'designer' ? 'Chosen for you by our designer from places we know.' : ''}
      </p>
      {list.map((c) => {
        const world = getWorld(c.worldId)
        const pressed = answers.placeId === c.place.id
        return (
          <button
            key={c.place.id}
            type="button"
            className="card card-pick world-card"
            aria-pressed={pressed}
            onClick={() => onChange({ placeId: c.place.id, worldId: c.worldId })}
          >
            <span className="world-bar" aria-hidden="true">
              {world.palette.map((s) => (
                <span key={s.hex} style={{ background: s.hex }} />
              ))}
            </span>
            <span className="world-eyebrow">{world.name}</span>
            <strong className="world-name">
              {c.place.name}, {c.place.area}
            </strong>
            <span className="muted small">{c.place.note}</span>
            {c.why ? <span className="small why">{c.why}</span> : null}
            <span className="row between">
              <span className="small">Estimated</span>
              <strong>{formatRange(c.estimate.low, c.estimate.high)}</strong>
            </span>
            <span className="chips-inline">
              {c.facts.map((f) => (
                <span key={f} className="tag">
                  {f}
                </span>
              ))}
            </span>
            {c.warning ? <span className="warn small">With kids: {c.warning}</span> : null}
          </button>
        )
      })}
      <p className="muted small">Estimates are rough ranges for planning. You can tell us if they're off once your board is ready.</p>
    </div>
  )
}

export function OutfitsStep({ answers, onChange }: StepBodyProps) {
  const current = answers.outfits ?? []
  const world = answers.worldId ? getWorld(answers.worldId) : undefined
  // The second row opens once the first has an answer, so the list never has a gap.
  const set = (person: 0 | 1, outfit: OutfitId) => onChange({ outfits: person === 0 ? [outfit, ...current.slice(1)] : [current[0], outfit] })
  return (
    <div className="stack">
      {(['One of you', 'The other'] as const).map((who, i) => (
        <fieldset key={who} className="stack-tight">
          <legend className="label">{who}</legend>
          <div className="chips">
            {OUTFITS.map((o) => (
              <button key={o.value} type="button" className="chip" aria-pressed={current[i] === o.value} aria-label={`${who}: ${o.label}`} disabled={i === 1 && !current[0]} onClick={() => set(i as 0 | 1, o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {world && current.length ? (
        <div className="card">
          <span className="label">In {world.name}</span>
          {outfitLines(world, current).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function TensionStep({ step, answers, onChange }: StepBodyProps) {
  const tension = generateTensions(answers)[step.tensionIndex ?? 0]
  if (!tension) return <p className="muted">Nothing to weigh up here. On to the flowers.</p>
  const current = answers.tensions?.[tension.id]
  const pick = (choice: 'a' | 'b' | 'both') => onChange({ tensions: { ...answers.tensions, [tension.id]: choice } })
  return (
    <div className="stack">
      <h2 className="question">{tension.question}</h2>
      <div className="pair">
        {(['a', 'b'] as const).map((key) => (
          <button key={key} type="button" className="card card-pick" aria-pressed={current === key} onClick={() => pick(key)}>
            <strong>{tension[key].label}</strong>
            <span className="muted small">{tension[key].detail}</span>
          </button>
        ))}
      </div>
      <button type="button" className="card card-pick card-dark" aria-pressed={current === 'both'} onClick={() => pick('both')}>
        <strong>{tension.both.label}</strong>
        <span className="small">{tension.both.detail}</span>
      </button>
    </div>
  )
}

export function RitualsStep({ answers, onChange }: StepBodyProps) {
  const chosen = answers.rituals ?? []
  return (
    <div className="stack">
      {suggestRituals(answers).map((r) => {
        const pressed = chosen.includes(r.id)
        return (
          <button
            key={r.id}
            type="button"
            className="card card-pick"
            aria-pressed={pressed}
            onClick={() => onChange({ rituals: pressed ? chosen.filter((id) => id !== r.id) : [...chosen, r.id] })}
          >
            <strong>{r.title}</strong>
            <span className="muted small">{r.detail}</span>
          </button>
        )
      })}
    </div>
  )
}

export function DayStep({ answers }: StepBodyProps) {
  const plan = planDay(answers)
  if (!plan) return <p className="muted">Choose a place, a month and a time of day, and we'll lay out the day.</p>
  return (
    <div className="card">
      <DayPlanList plan={plan} />
    </div>
  )
}
