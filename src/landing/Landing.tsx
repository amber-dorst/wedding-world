import { useEffect, useState, type ReactNode } from 'react'
import { sceneFocus, sceneImage } from '../art/sceneImages'
import type { LandscapeId, WorldId } from '../domain/types'
import { getWorld } from '../domain/worlds'

/** Example boards: what a couple gets, shown before they give us anything. */
const EXAMPLES: readonly { world: WorldId; landscape: LandscapeId; place: string; story: string }[] = [
  { world: 'storm-lighthouse', landscape: 'cliffs-water', place: 'Portland Head Light, September', story: 'Coffee on the porch through every storm' },
  { world: 'city-after-dark', landscape: 'city', place: 'A Chicago rooftop, December', story: 'Our first apartment, eleven floors up' },
  { world: 'garden-romance', landscape: 'garden', place: 'Chicago Botanic Garden, June', story: 'Grandma’s peonies and an old family ring' },
  { world: 'desert-moon', landscape: 'desert', place: 'Joshua Tree, October', story: 'The road trip where we got gloriously lost' },
  { world: 'forest-witch', landscape: 'woods', place: 'Great Smoky Mountains, October', story: 'Every first date was a hike' },
  { world: 'candlelit-cathedral', landscape: 'chapel', place: 'A candlelit chapel, February', story: 'The hymn we both still know by heart' },
]

const STEPS = [
  ['Tell us one true thing', 'A song, a place, the way you met. Everything grows from it.'],
  ['Watch your world build', 'Colours, a place, the look and the people fill in as you answer.'],
  ['Get the place, the cost and the plan', 'Real places, honest price ranges, and your day timed to the light.'],
] as const

function picture(i: number): string {
  const ex = EXAMPLES[i]
  return sceneImage(ex.landscape, getWorld(ex.world).palette)
}

export function Landing({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setShown((n) => (n + 1) % EXAMPLES.length), 4000)
    return () => window.clearInterval(timer)
  }, [])
  const ex = EXAMPLES[shown]
  const world = getWorld(ex.world)

  return (
    <main className="screen landing">
      <p className="wordmark">Wedding Worlds</p>
      <section className="landing-hero" aria-label="An example board">
        {EXAMPLES.map((e, i) => (
          <img key={e.world} className={i === shown ? 'landing-hero-img landing-hero-on' : 'landing-hero-img'} src={picture(i)} style={{ objectPosition: sceneFocus(e.landscape, getWorld(e.world).palette) }} alt="" aria-hidden="true" />
        ))}
        <div className="landing-hero-text" aria-live="off">
          <span className="landing-hero-world">{world.name}</span>
          <span className="landing-hero-story">“{ex.story}”</span>
          <span className="landing-hero-place">{ex.place}</span>
          <span className="landing-swatches">
            {world.palette.map((s) => (
              <span key={s.hex} style={{ background: s.hex }} />
            ))}
          </span>
        </div>
      </section>

      <h1 className="display landing-title">See your wedding before you plan it.</h1>
      <p className="muted">Tell us one thing that’s yours. Watch a whole wedding grow from it: colours, a real place, the look, honest costs and a plan for the day.</p>
      <div className="landing-actions">{children}</div>
      <ul className="landing-promises" aria-label="Before you start">
        <li>About 6 minutes</li>
        <li>Free</li>
        <li>No sign-up</li>
      </ul>

      <section className="landing-section" aria-labelledby="how-title">
        <h2 id="how-title" className="h2">
          How it works
        </h2>
        <ol className="landing-steps">
          {STEPS.map(([title, body]) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{body}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section" aria-labelledby="worlds-title">
        <h2 id="worlds-title" className="h2">
          A few of the worlds
        </h2>
        <ul className="landing-worlds" tabIndex={0} aria-label="Example worlds, scroll sideways">
          {EXAMPLES.map((e, i) => {
            const w = getWorld(e.world)
            return (
              <li key={e.world} className="landing-world">
                <img src={picture(i)} alt="" width={1016} height={334} />
                <strong>{w.name}</strong>
                <span className="small">{e.place}</span>
                <span className="landing-world-line">{w.closingLine}</span>
              </li>
            )
          })}
        </ul>
        <p className="small">Built from 108 real places, with costs shown as honest ranges.</p>
      </section>
    </main>
  )
}
