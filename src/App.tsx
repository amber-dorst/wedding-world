import { useEffect } from 'react'
import { BoardScreen } from './board/BoardScreen'
import { navigate, useRoute } from './router'
import { decodeShare } from './domain/share'
import { SessionScreen } from './session/SessionScreen'
import { ShareScreen } from './share/ShareScreen'
import { stepRenderers } from './session/steps'
import { useSession } from './session/useSession'

export default function App() {
  const route = useRoute()
  const [state, dispatch] = useSession()
  const started = state.stepIndex > 0 || Object.keys(state.answers).length > 0

  useEffect(() => {
    if (route === 'session' && state.finished) navigate('board')
  }, [route, state.finished])

  if (route.startsWith('b/')) {
    const shared = decodeShare(route.slice(2))
    if (!shared) {
      return (
        <main className="screen">
          <h1 className="display">This board link is damaged.</h1>
          <p className="muted">Ask for the link again, or design your own.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('')}>
            Design your own
          </button>
        </main>
      )
    }
    return (
      <BoardScreen answers={shared}>
        <div className="board-cta">
          <p>Made with Wedding Worlds.</p>
          <button type="button" className="btn btn-light" onClick={() => navigate('')}>
            Design your own world
          </button>
        </div>
      </BoardScreen>
    )
  }

  if (route === 'share' && state.answers.placeId) {
    return <ShareScreen answers={state.answers} onBack={() => navigate('board')} />
  }

  if (route === 'session' && !state.finished) {
    return <SessionScreen state={state} dispatch={dispatch} renderers={stepRenderers} onExit={() => navigate('')} />
  }

  if (route === 'board' && state.answers.placeId) {
    return (
      <BoardScreen
        answers={state.answers}
        onChange={(patch) => dispatch({ type: 'set', patch })}
        onEdit={() => {
          dispatch({ type: 'back' })
          navigate('session')
        }}
        onShare={() => navigate('share')}
      />
    )
  }

  return (
    <main className="screen">
      <p className="eyebrow">Wedding Worlds</p>
      <h1 className="display">Design your wedding, then carry it to the day.</h1>
      <p className="muted">Start with what already means something to you both. Your board builds as you answer.</p>
      <div className="spacer" />
      {state.finished ? (
        <button type="button" className="btn btn-primary" onClick={() => navigate('board')}>
          Open your board
        </button>
      ) : null}
      <button type="button" className={state.finished ? 'btn btn-secondary' : 'btn btn-primary'} onClick={() => navigate('session')}>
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
