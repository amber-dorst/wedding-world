import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { accountRepository } from '../data/accountRepository'
import type { Backend } from '../data/backend'
import { deviceRepository } from '../data/deviceRepository'
import { SESSION_KEY } from '../session/storage'
import { NORTH_SHORE } from '../test/fixtures'
import { fakeAuth, fakeTable } from '../test/fakes'

function finishedSession() {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ version: 1, stepIndex: 18, finished: true, answers: NORTH_SHORE }))
}

describe('saving and accounts', () => {
  beforeEach(() => {
    localStorage.clear()
    location.hash = ''
  })

  it('saves a finished board to the device and lists it', async () => {
    finishedSession()
    location.hash = '/board'
    render(<App backend={{ device: deviceRepository() }} />)
    expect(await screen.findByText('Saved on this device.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Your boards' }))
    expect(await screen.findByRole('button', { name: 'Open Split Rock Lighthouse' })).toBeInTheDocument()
    expect(screen.getByText(/Accounts are not switched on here yet/)).toBeInTheDocument()
  })

  it('asks before deleting, then deletes', async () => {
    const device = deviceRepository()
    await device.save({ id: 'b1', answers: NORTH_SHORE, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' })
    location.hash = '/account'
    render(<App backend={{ device }} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Split Rock Lighthouse' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete Split Rock Lighthouse' }))
    expect(await screen.findByText('No saved boards yet. A board saves once you finish the session.')).toBeInTheDocument()
  })

  it('opens a saved board', async () => {
    const device = deviceRepository()
    await device.save({ id: 'b1', answers: { ...NORTH_SHORE, line: 'From the list' }, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' })
    location.hash = '/account'
    render(<App backend={{ device }} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Open Split Rock Lighthouse' }))
    expect(await screen.findByText('From the list')).toBeInTheDocument()
  })

  it('sends a sign-in link, then moves device boards into the account', async () => {
    const device = deviceRepository()
    await device.save({ id: 'b1', answers: NORTH_SHORE, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' })
    const auth = fakeAuth()
    const table = fakeTable()
    const backend: Backend = { device, auth, account: accountRepository(table) }
    location.hash = '/account'
    render(<App backend={backend} />)
    fireEvent.change(await screen.findByLabelText(/Email/), { target: { value: 'us@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Email me a sign-in link' }))
    await waitFor(() => expect(auth.sent).toEqual(['us@example.com']))
    act(() => auth.emit({ id: 'u1', email: 'us@example.com' }))
    expect(await screen.findByText(/moved one board/)).toBeInTheDocument()
    expect(table.rows).toHaveLength(1)
    expect(await device.all()).toEqual([])
    expect(screen.getByText(/in your account \(us@example.com\)/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete our account' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete our account and boards' }))
    await waitFor(() => expect(auth.deleted).toBe(true))
  })
})
