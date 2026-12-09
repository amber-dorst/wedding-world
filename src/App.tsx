import { navigate, useRoute } from './router'
import { SessionScreen } from './session/SessionScreen'
import { stepRenderers } from './session/steps'
import { useSession } from './session/useSession'

export default function App() {
  const route = useRoute()
  const [state, dispatch] = useSession()
  const started = state.stepIndex > 0 || Object.keys(state.answers).length > 0

  if (route === 'session' && !state.finished) {
    return <SessionScreen state={state} dispatch={dispatch} renderers={stepRenderers} onExit={() => navigate('')} />
  }

  if (route === 'session' && state.finished) {
    return (
      <main className="screen">
        <p className="eyebrow">Wedding Worlds</p>
        <h1 className="display">Your board is ready.</h1>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: 'back' })}>
          Back to the session
        </button>
      </main>
    )
  }

  return (
    <main className="screen">
      <p className="eyebrow">Wedding Worlds</p>
      <h1 className="display">Design your wedding, then carry it to the day.</h1>
      <p className="muted">Start with what already means something to you both. Your board builds as you answer.</p>
      <div className="spacer" />
      <button type="button" className="btn btn-primary" onClick={() => navigate('session')}>
        {started ? 'Continue your board' : 'Start your board'}
      </button>
      {started ? (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            dispatch({ type: 'reset' })
            navigate('session')
          }}
        >
          Start over
        </button>
      ) : null}
    </main>
  )
}
