import { useEffect, useState } from 'react'
import { AccountScreen } from './account/AccountScreen'
import { BoardScreen } from './board/BoardScreen'
import { type Backend, loadBackend } from './data/backend'
import { cloudConfig } from './data/config'
import { deviceRepository } from './data/deviceRepository'
import { useAutosave } from './data/useAutosave'
import { useStore } from './data/useStore'
import { decodeShare } from './domain/share'
import { navigate, useRoute } from './router'
import { SessionScreen } from './session/SessionScreen'
import { stepRenderers } from './session/steps'
import { useSession } from './session/useSession'
import { ShareScreen } from './share/ShareScreen'

interface Props {
  /** Tests pass a backend; the app builds one from the environment. */
  backend?: Backend
}

export default function App({ backend: given }: Props) {
  const route = useRoute()
  const [state, dispatch] = useSession()
  const [backend, setBackend] = useState<Backend>(() => given ?? { device: deviceRepository() })
  const [loading, setLoading] = useState(() => !given && cloudConfig() !== undefined)
  const store = useStore(backend, loading)
  const saveStatus = useAutosave(state, dispatch, store)
  const started = state.stepIndex > 0 || Object.keys(state.answers).length > 0

  useEffect(() => {
    if (!loading) return
    loadBackend().then((b) => {
      setBackend(b)
      setLoading(false)
    })
  }, [loading])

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

  if (route === 'account') {
    return (
      <AccountScreen
        store={store}
        auth={backend.auth}
        currentId={state.boardId}
        onOpen={async (id) => {
          const board = await store.repo.get(id)
          if (!board) return
          dispatch({ type: 'load', boardId: board.id, answers: board.answers, plan: board.plan })
          navigate('board')
        }}
        onNew={() => {
          dispatch({ type: 'reset' })
          navigate('session')
        }}
        onBack={() => navigate(state.finished ? 'board' : '')}
      />
    )
  }

  if (route === 'share' && state.answers.placeId) {
    return <ShareScreen answers={state.answers} onBack={() => navigate('board')} />
  }

  if (route === 'session' && !state.finished) {
    return <SessionScreen state={state} dispatch={dispatch} renderers={stepRenderers} onExit={() => navigate('')} />
  }

  if (route === 'board' && state.answers.placeId) {
    const where = store.repo.kind === 'account' ? 'to your account' : 'on this device'
    return (
      <BoardScreen
        answers={state.answers}
        onChange={(patch) => dispatch({ type: 'set', patch })}
        onEdit={() => {
          dispatch({ type: 'back' })
          navigate('session')
        }}
        onShare={() => navigate('share')}
      >
        <p className="save-status" role="status">
          {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? `Saved ${where}.` : saveStatus === 'error' ? 'Not saved yet. We will try again on your next change.' : ''}
        </p>
        <button type="button" className="btn-link board-link" onClick={() => navigate('account')}>
          Your boards
        </button>
      </BoardScreen>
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
      <button type="button" className="btn-link" onClick={() => navigate('account')}>
        Your boards and account
      </button>
    </main>
  )
}
