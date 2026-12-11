import { useState } from 'react'
import { tonesFrom } from '../art/scene'
import { sceneFocus, sceneImage } from '../art/sceneImages'
import { suggestPalette } from '../domain/engine'
import { getPlace } from '../domain/places'
import type { Answers, Board, Swatch, TileId } from '../domain/types'
import { TILE_IDS } from '../domain/types'
import { getWorld } from '../domain/worlds'

const LABELS: Record<TileId, string> = {
  colours: 'Colours',
  look: 'Look',
  flowers: 'Flowers',
  place: 'Place',
  people: 'People',
  motif: 'Motif',
}

/** The brand's own dusk: what the picture shows before the couple has said anything. */
const DUSK: readonly Swatch[] = [
  { name: 'Black diamond', hex: '#15191D' },
  { name: 'Superior slate', hex: '#4D5B64' },
  { name: 'Fog', hex: '#9AA6AD' },
  { name: 'Ember', hex: '#B83A4B' },
  { name: 'Storm white', hex: '#F6F5F2' },
]

/** Their colours as they stand: chosen, or previewed from their own words as they type. */
function livePalette(answers: Answers, board: Board): readonly Swatch[] {
  if (answers.palette?.length) return answers.palette
  if (answers.motif?.description.trim() || answers.words?.length) return suggestPalette(answers).palette
  return board.palette.length ? board.palette : DUSK
}

function liveLandscape(answers: Answers) {
  const place = answers.placeId ? getPlace(answers.placeId) : undefined
  if (place) return answers.landscape && place.landscapes.includes(answers.landscape) ? answers.landscape : place.landscapes[0]
  return answers.landscape
}

/** A live picture of the couple's world at the top of every step, painted from their answers so far. */
export function LiveBoard({ answers, board }: { answers: Answers; board: Board }) {
  const palette = livePalette(answers, board)
  const landscape = liveLandscape(answers)
  const src = sceneImage(landscape, palette)
  const focus = { objectPosition: sceneFocus(landscape, palette) }
  // A wash of their own colours over the painting, so it shifts as they choose.
  const tones = tonesFrom(palette)
  const wash = { background: `linear-gradient(${tones.accent}, ${tones.sky} 55%, ${tones.ground})` }
  // The previous picture stays underneath while the new one fades in.
  const [previous, setPrevious] = useState(src)
  const status = `${board.filledCount} of 6`
  const story = answers.motif?.description.trim()
  const world = answers.worldId ? getWorld(answers.worldId).name : undefined
  const words = (answers.words ?? []).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' · ')

  return (
    <section className="live" aria-label="Your board so far">
      <img className="live-img" src={previous} style={focus} alt="" aria-hidden="true" />
      <img key={src} className="live-img live-img-new" src={src} style={focus} alt="Your world so far" onAnimationEnd={() => setPrevious(src)} />
      <div className="live-wash" style={wash} aria-hidden="true" />
      <div className="live-top">{world ?? 'Your world'}</div>
      <div className="live-bottom">
        {story ? <p className="live-story">“{story}”</p> : <p className="live-story live-story-quiet">It starts with you two.</p>}
        {words ? <p className="live-words">{words}</p> : null}
        <div className="live-progress">
        <ul className="live-pips">
          {[...TILE_IDS].sort((a, b) => Number(Boolean(board.tiles[b])) - Number(Boolean(board.tiles[a]))).map((id, i) => (
            <li key={id} className={board.tiles[id] ? 'live-pip live-pip-on' : 'live-pip'} style={board.tiles[id] ? { background: palette[i % palette.length].hex } : undefined}>
              <span className="visually-hidden">
                {LABELS[id]}: {board.tiles[id] ? 'in place' : 'not yet'}
              </span>
            </li>
          ))}
        </ul>
        <span className="live-status">{status} on your board</span>
        </div>
      </div>
    </section>
  )
}
