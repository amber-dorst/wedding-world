import { track } from '../analytics/analytics'
import { useId, useState } from 'react'
import { CARD_SIZES, type CardKind, buildCard, cardFileName } from '../art/cards'
import { type ShareOptions, DEFAULT_SHARE, shareUrl } from '../domain/share'
import type { Answers } from '../domain/types'
import { deliverFile, renderCard } from './renderCard'

interface Props {
  answers: Answers
  onBack: () => void
}

const KINDS: CardKind[] = ['story', 'pin', 'square', 'stylist']

/** Share a read-only link or save image cards. Names and the month stay off unless switched on. */
export function ShareScreen({ answers, onBack }: Props) {
  const [options, setOptions] = useState<ShareOptions>(DEFAULT_SHARE)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState<CardKind | null>(null)
  const linkId = useId()
  const link = shareUrl(location.origin, location.pathname, answers, options)
  const hasNames = (answers.people ?? []).some((p) => p.name.trim())

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link copied.')
      track('Share link copied', { names: String(options.names), month: String(options.date) })
    } catch {
      setStatus('Copy did not work here. Select the link above and copy it.')
    }
  }

  async function save(kind: CardKind) {
    const card = buildCard(kind, answers, options, `${location.host}${location.pathname}`.replace(/\/(index\.html)?$/, ''))
    if (!card) return
    setBusy(kind)
    setStatus(`Making your ${CARD_SIZES[kind].label.toLowerCase()} card...`)
    try {
      const how = await deliverFile(await renderCard(card), cardFileName(kind, answers))
      track('Card saved', { kind })
      setStatus(how === 'shared' ? 'Shared.' : `Saved ${cardFileName(kind, answers)}.`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Something went wrong making the image.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <main className="screen">
      <p className="eyebrow">Share</p>
      <h1 className="display">Show people your world.</h1>
      <p className="muted">
        People you share with see the board only. Your story, home, budget and plan B always stay with you.
      </p>

      <fieldset className="card share-options">
        <legend className="label">Include</legend>
        <label className="check">
          <input type="checkbox" checked={options.names} disabled={!hasNames} onChange={(e) => setOptions({ ...options, names: e.target.checked })} />
          <span>Names of your people{hasNames ? '' : ' (none added)'}</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={options.date} disabled={!answers.timing} onChange={(e) => setOptions({ ...options, date: e.target.checked })} />
          <span>The month{answers.timing ? '' : ' (not picked yet)'}</span>
        </label>
      </fieldset>

      <div className="field">
        <label htmlFor={linkId}>A link anyone can open</label>
        <input id={linkId} className="input" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="btn btn-primary" onClick={copy}>
          Copy link
        </button>
      </div>

      <h2 className="h2">Save an image</h2>
      <div className="share-cards">
        {KINDS.map((kind) => (
          <button key={kind} type="button" className="btn btn-secondary" disabled={busy !== null} onClick={() => save(kind)}>
            {CARD_SIZES[kind].label}
            <span className="small"> {CARD_SIZES[kind].width} by {CARD_SIZES[kind].height}</span>
          </button>
        ))}
      </div>
      <p className="small muted">The stylist card lists your colours with their codes, the look, flowers and light.</p>

      <p role="status" aria-live="polite" className="small">
        {status}
      </p>
      <button type="button" className="btn-link" onClick={onBack}>
        Back to your board
      </button>
    </main>
  )
}
