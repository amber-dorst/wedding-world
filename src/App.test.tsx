import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { encodeShare } from './domain/share'
import { NORTH_SHORE } from './test/fixtures'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    location.hash = ''
  })

  it('shows the headline and starts the session', async () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('See your wedding before you plan it')
    fireEvent.click(screen.getByRole('button', { name: 'Start your board' }))
    expect(await screen.findByText(/Chapter 1 of 7/)).toBeInTheDocument()
  })

  it('opens a shared board read-only', () => {
    location.hash = `/b/${encodeShare(NORTH_SHORE)}`
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Split Rock Lighthouse')
    expect(screen.queryByText(/Our estimate/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Change your answers' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Design your own world' })).toBeInTheDocument()
  })

  it('says so when a shared link is damaged', () => {
    location.hash = '/b/1notaboard'
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('damaged')
  })
})
