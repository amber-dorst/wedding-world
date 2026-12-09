import type { Board, TileId } from '../domain/types'
import { TILE_IDS } from '../domain/types'

const LABELS: Record<TileId, string> = {
  colours: 'Colours',
  look: 'Look',
  flowers: 'Flowers',
  place: 'Place',
  people: 'People',
  motif: 'Motif',
}

/** The six-tile board strip that fills in as the couple answers. */
export function BoardStrip({ board }: { board: Board }) {
  const status = board.filledCount === 0 ? 'Waiting for your first answer' : `${board.filledCount} of 6 in place`
  return (
    <section className="strip" aria-label="Your board so far">
      <div className="strip-head">
        <span>Your board</span>
        <span>{status}</span>
      </div>
      <ul className="strip-tiles">
        {TILE_IDS.map((id, i) => {
          const filled = board.tiles[id]
          const colour = board.palette.length ? board.palette[i % board.palette.length].hex : '#15191D'
          return (
            <li key={id} className="strip-tile">
              <span
                className={filled ? 'tile tile-filled' : 'tile'}
                style={filled ? { background: id === 'colours' ? undefined : colour } : undefined}
                aria-hidden="true"
              >
                {filled && id === 'colours' ? (
                  <span className="tile-palette">
                    {board.palette.slice(0, 5).map((s) => (
                      <span key={s.hex + s.name} style={{ background: s.hex }} />
                    ))}
                  </span>
                ) : null}
              </span>
              <span className="tile-label">
                {LABELS[id]}
                <span className="visually-hidden">{filled ? ': in place' : ': not yet'}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
