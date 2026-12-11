import type { CSSProperties, ReactNode } from 'react'
import { sceneFocus, sceneImage } from '../art/sceneImages'
import { tonesFrom } from '../art/scene'
import { buildBoard } from '../domain/board'
import { textOn } from '../domain/colour'
import { planDay } from '../domain/dayplan'
import { getPlace } from '../domain/places'
import { suggestRituals } from '../domain/rituals'
import { FLOWER_STYLES, GUEST_GROUPS } from '../domain/session'
import { formatClock } from '../domain/sun'
import { lookParts } from '../domain/tensions'
import type { Answers } from '../domain/types'
import { getWorld } from '../domain/worlds'
import { formatMonth } from '../domain/months'
import { DayPlanList } from './DayPlanList'
import { EstimateBlock } from './EstimateBlock'

interface Props {
  answers: Answers
  /** Without onChange the board is read-only (a shared link): no estimate, no editing. */
  onChange?: (patch: Partial<Answers>) => void
  onEdit?: () => void
  onShare?: () => void
  onPlan?: () => void
  children?: ReactNode
}

/** The finished board. The couple's palette takes over the whole screen. */
export function BoardScreen({ answers, onChange, onEdit, onShare, onPlan, children }: Props) {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  if (!place || !answers.worldId) {
    return (
      <main className="screen">
        <h1 className="display">Your board needs a place first.</h1>
        {onEdit ? (
          <button type="button" className="btn btn-primary" onClick={onEdit}>
            Back to the session
          </button>
        ) : null}
      </main>
    )
  }
  const world = getWorld(answers.worldId)
  const look = lookParts(answers)
  const board = buildBoard(answers)
  const tones = tonesFrom(board.palette)
  const ink = textOn(tones.ground)
  const theme = {
    '--board-bg': tones.ground,
    '--board-ink': ink,
    '--board-panel': ink === '#FFFFFF' ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)',
    '--board-line': ink === '#FFFFFF' ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.25)',
  } as CSSProperties
  const landscape = answers.landscape && place.landscapes.includes(answers.landscape) ? answers.landscape : place.landscapes[0]
  const plan = planDay(answers)
  const month = answers.timing?.planA
  const rituals = suggestRituals(answers).filter((r) => answers.rituals?.includes(r.id))
  const people = (answers.people ?? []).filter((p) => p.role.trim())
  const flowers = FLOWER_STYLES.find((f) => f.value === answers.flowers)?.label

  return (
    <main className="board" style={theme}>
      <div className="board-hero">
        <img
          src={sceneImage(landscape, board.palette)}
          style={{ objectPosition: sceneFocus(landscape, board.palette) }}
          alt={`Illustration of ${place.note.toLowerCase()}, in your colours`}
          width={1016}
          height={334}
        />
        <div className="board-hero-text">
          <span className="board-eyebrow">{onChange ? 'Your' : 'Their'} wedding world is</span>
          <span className="board-world">{world.name}</span>
          <h1 className="board-title">
            {place.name}
            {month ? `, ${formatMonth(month).split(' ')[0]}` : ''}
          </h1>
        </div>
      </div>

      <div className="board-body">
        {answers.motif?.description.trim() ? (
          <p className="board-story">
            <span className="board-eyebrow">Built around</span>
            <span className="board-story-text">“{answers.motif.description.trim()}”</span>
          </p>
        ) : null}

        <div className="board-palette" role="img" aria-label={`Palette: ${board.palette.map((s) => s.name).join(', ')}`}>
          {board.palette.map((s) => (
            <span key={s.hex + s.name} style={{ background: s.hex }} />
          ))}
        </div>

        <div className="board-tiles">
          <Tile title="The look" wide>
            {look?.outfits.map((line) => (
              <span key={line} className="board-tile-line">
                {line}
              </span>
            ))}
            {look?.choices.length ? <span className="board-tile-note">{look.choices.join(' · ')}</span> : null}
          </Tile>
          <Tile title="Flowers">{flowers ? `${flowers}. ${world.bouquet}` : world.bouquet}</Tile>
          <Tile title="People">
            {people.length
              ? people.map((p) => (p.name.trim() ? `${p.name}: ${p.role}` : p.role)).join('. ')
              : (answers.guests ?? []).map((g) => GUEST_GROUPS.find((o) => o.value === g)?.label).join(', ') || 'Just the two of you'}
          </Tile>
          <Tile title="Rituals">{rituals.length ? rituals.map((r) => r.title).join('. ') : 'Add some from your session.'}</Tile>
        </div>

        {plan ? (
          <section aria-labelledby="day-title">
            <h2 id="day-title" className="board-h2">
              The day, worked back from the light
            </h2>
            <p className="small">
              Mid {month ? formatMonth(month) : 'month'} at {place.name}: sunrise {formatClock(plan.sunrise)}, sunset {formatClock(plan.sunset)}.
            </p>
            <DayPlanList plan={plan} />
          </section>
        ) : null}

        {onChange ? <EstimateBlock answers={answers} place={place} onChange={onChange} /> : null}

        {board.line ? <p className="board-line">{board.line}</p> : null}

        {onShare || onPlan ? (
        <div className="board-actions">
          {onShare ? (
            <button type="button" className="btn btn-ghost" onClick={onShare}>
              Share
            </button>
          ) : null}
          {onPlan ? (
            <button type="button" className="btn btn-light" onClick={onPlan}>
              Start planning it
            </button>
          ) : null}
        </div>
        ) : null}
        {onEdit ? (
          <button type="button" className="btn-link board-link" onClick={onEdit}>
            Change your answers
          </button>
        ) : null}
        {children}
      </div>
    </main>
  )
}

function Tile({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'board-tile board-tile-wide' : 'board-tile'}>
      <span className="board-tile-title">{title}</span>
      <span className="board-tile-body">{children}</span>
    </div>
  )
}
