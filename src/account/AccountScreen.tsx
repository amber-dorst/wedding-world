import { type FormEvent, useEffect, useId, useState } from 'react'
import { type BoardSummary, exportDocument } from '../domain/boards'
import type { AuthService } from '../data/repository'
import type { Store } from '../data/useStore'

interface Props {
  store: Store
  auth?: AuthService
  currentId?: string
  onOpen: (id: string) => void
  onNew: () => void
  onBack: () => void
}

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

/** Saved boards, sign-in by emailed link, and the couple's data controls (download, delete). */
export function AccountScreen({ store, auth, currentId, onOpen, onNew, onBack }: Props) {
  const { account, repo, revision, touch, moved } = store
  const [boards, setBoards] = useState<BoardSummary[] | undefined>()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [confirming, setConfirming] = useState<string | null>(null)
  const emailId = useId()

  useEffect(() => {
    let live = true
    repo
      .list()
      .then((list) => live && setBoards(list))
      .catch(() => live && setBoards([]))
    return () => {
      live = false
    }
  }, [repo, revision])

  async function act(work: () => Promise<void>, done: string) {
    try {
      await work()
      setMessage(done)
      setConfirming(null)
      touch()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That did not work. Please try again.')
    }
  }

  async function sendLink(event: FormEvent) {
    event.preventDefault()
    if (!auth || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setMessage('Please enter an email address.')
      return
    }
    await act(() => auth.sendLink(email.trim(), `${location.origin}${location.pathname}#/account`), `We sent a sign-in link to ${email.trim()}. Open it on this device.`)
  }

  async function download() {
    const blob = new Blob([exportDocument(await repo.all(), new Date().toISOString())], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wedding-worlds-boards.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    setMessage('Downloaded all your boards.')
  }

  const where = account ? `in your account (${account.email})` : 'on this device only'

  return (
    <main className="screen">
      <p className="eyebrow">Your boards</p>
      <h1 className="display">Everything you have designed.</h1>
      <p className="muted">Boards save as you go, {where}.</p>
      {moved > 0 ? <p className="small">We moved {moved === 1 ? 'one board' : `${moved} boards`} from this device into your account.</p> : null}

      {boards === undefined ? (
        <p className="small">Loading...</p>
      ) : boards.length === 0 ? (
        <p className="small">No saved boards yet. A board saves once you finish the session.</p>
      ) : (
        <ul className="board-list" aria-label="Saved boards">
          {boards.map((b) => (
            <li key={b.id} className="card board-row">
              <div>
                <strong>{b.title}</strong>
                <span className="small muted">
                  {' '}
                  {b.id === currentId ? 'Open now. ' : ''}Saved {dateFormat.format(new Date(b.updatedAt))}
                </span>
              </div>
              <div className="row">
                <button type="button" className="btn btn-secondary" aria-label={`Open ${b.title}`} onClick={() => onOpen(b.id)}>
                  Open
                </button>
                {confirming === b.id ? (
                  <button
                    type="button"
                    className="btn btn-danger"
                    aria-label={`Yes, delete ${b.title}`}
                    onClick={() => act(() => repo.remove(b.id), `Deleted ${b.title}.`)}
                  >
                    Yes, delete
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary" aria-label={`Delete ${b.title}`} onClick={() => setConfirming(b.id)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn-primary" onClick={onNew}>
        Start a new board
      </button>

      <section className="card stack" aria-labelledby="acct-title">
        <h2 id="acct-title" className="h2">
          {account ? 'Your account' : auth ? 'Keep boards in an account' : 'Where your boards live'}
        </h2>
        {account === undefined ? (
          <p className="small">Checking...</p>
        ) : account ? (
          <button type="button" className="btn btn-secondary" onClick={() => auth && act(() => auth.signOut(), 'Signed out. New boards save on this device.')}>
            Sign out
          </button>
        ) : auth ? (
          <form className="field" onSubmit={sendLink}>
            <label htmlFor={emailId}>Email. We send a link; there is no password.</label>
            <input id={emailId} className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" className="btn btn-primary">
              Email me a sign-in link
            </button>
          </form>
        ) : (
          <p className="small">Your boards are saved on this device. Share a board to keep its link anywhere.</p>
        )}
      </section>

      <section className="card stack" aria-labelledby="data-title">
        <h2 id="data-title" className="h2">
          Your data
        </h2>
        <p className="small">Download a copy of every board, or delete them for good.</p>
        <button type="button" className="btn btn-secondary" onClick={download}>
          Download everything
        </button>
        {confirming === 'all' ? (
          <button type="button" className="btn btn-danger" onClick={() => act(() => repo.removeAll(), 'All boards deleted.')}>
            Yes, delete every board
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setConfirming('all')}>
            Delete all boards
          </button>
        )}
        {account && auth ? (
          confirming === 'account' ? (
            <button type="button" className="btn btn-danger" onClick={() => act(() => auth.deleteAccount(), 'Your account and its boards are deleted.')}>
              Yes, delete our account and boards
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming('account')}>
              Delete our account
            </button>
          )
        ) : null}
      </section>

      <p role="status" aria-live="polite" className="small">
        {message}
      </p>
      <button type="button" className="btn-link" onClick={onBack}>
        Back
      </button>
    </main>
  )
}
