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
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('What already means something to you both?')
    const next = screen.getByRole('button', { name: 'Next' })
    expect(next).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'A ring' }))
    expect(screen.getByRole('button', { name: 'A ring' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(next)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tell us about it')
  })

  it('fills the board strip as answers arrive', () => {
    render(<Harness />)
    expect(screen.getByText('Waiting for your first answer')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'A ring' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText('In a few words'), { target: { value: 'Opal, wrapped in black' } })
    expect(screen.getByText('1 of 6 in place')).toBeInTheDocument()
  })
})
