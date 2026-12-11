import { fireEvent, render, screen } from '@testing-library/react'
import { useReducer } from 'react'
import { describe, expect, it } from 'vitest'
import { initialSession, sessionReducer } from '../domain/sessionState'
import { SessionScreen } from './SessionScreen'

function Harness() {
  const [state, dispatch] = useReducer(sessionReducer, initialSession)
  return <SessionScreen state={state} dispatch={dispatch} />
}

describe('SessionScreen', () => {
  it('blocks Next until the step is answered, then moves on', () => {
    render(<Harness />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start with one thing only you two would understand')
    const next = screen.getByRole('button', { name: 'Next' })
    expect(next).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'A ring or an heirloom' }))
    expect(screen.getByRole('button', { name: 'A ring or an heirloom' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(next)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Describe it')
  })

  it('asks about the kind of story they picked, with an example that fits it', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'The song we slow-dance to' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Which song, and where were you?')
    expect(screen.getByLabelText('In a few words')).toHaveAttribute('placeholder', expect.stringMatching(/^For example: Harvest Moon/))
    expect(screen.queryByPlaceholderText(/Opal/)).not.toBeInTheDocument()
  })

  it('fills the board strip as answers arrive', () => {
    render(<Harness />)
    expect(screen.getByText('0 of 6 on your board')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'A ring or an heirloom' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText('In a few words'), { target: { value: 'Opal, wrapped in black' } })
    expect(screen.getByText('1 of 6 on your board')).toBeInTheDocument()
  })

  it('shows a live picture of their world that changes as they answer', () => {
    const { container } = render(<Harness />)
    expect(screen.getByRole('img', { name: /Your world so far/ })).toHaveAttribute('src', expect.stringMatching(/horizon-[ab]/))
    const picture = () => container.querySelector('.live-wash')?.getAttribute('style')
    const first = picture()
    fireEvent.click(screen.getByRole('button', { name: 'A ring or an heirloom' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText('In a few words'), { target: { value: 'Opal, wrapped in black' } })
    expect(screen.getByText('“Opal, wrapped in black”')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Moody' }))
    expect(picture()).not.toBe(first)
  })
})
