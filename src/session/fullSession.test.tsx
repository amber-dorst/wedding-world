import { fireEvent, render, screen } from '@testing-library/react'
import { useReducer } from 'react'
import { describe, expect, it } from 'vitest'
import { initialSession, sessionReducer } from '../domain/sessionState'
import { SessionScreen } from './SessionScreen'
import { stepRenderers } from './stepRenderers'

function Harness() {
  const [state, dispatch] = useReducer(sessionReducer, initialSession)
  if (state.finished) return <p>Finished with {JSON.stringify(state.answers.placeId)}</p>
  return <SessionScreen state={state} dispatch={dispatch} renderers={stepRenderers} />
}

const next = () => fireEvent.click(screen.getByRole('button', { name: /^(Next|Skip for now|See our board)$/ }))
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const title = () => screen.getByRole('heading', { level: 1 }).textContent

describe('the whole design session', () => {
  it('can be completed start to finish with the scripted engine', () => {
    render(<Harness />)
    tap('A ring or an heirloom')
    next()
    fireEvent.change(screen.getByLabelText('In a few words'), { target: { value: 'Opal, white at the center, wrapped in black' } })
    next()
    tap('Moody')
    tap('Wild')
    next()
    expect(title()).toBe('Your colours')
    expect(screen.getByText('2 colours came from your own words.')).toBeInTheDocument()
    next()
    tap('Our kids')
    tap('A parent')
    next()
    expect(screen.getByDisplayValue('Carries the rings')).toBeInTheDocument()
    next()
    tap('Just a month')
    next()
    fireEvent.change(screen.getByLabelText('Plan A month'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Plan A year'), { target: { value: String(new Date().getFullYear() + 2) } })
    expect(screen.getByText('Book the photographer')).toBeInTheDocument()
    next()
    tap('US Midwest')
    next()
    tap('Worth a drive')
    next()
    tap('Cliffs over water')
    next()
    expect(title()).toBe('Three worlds for you')
    tap(/Split Rock Lighthouse/)
    next()
    expect(title()).toBe('What are you each wearing?')
    expect(screen.getByRole('button', { name: 'The other: A suit' })).toBeDisabled()
    tap('One of you: A suit')
    tap('The other: A dress')
    expect(screen.getByText(/Charcoal or black wool/)).toBeInTheDocument()
    expect(screen.getByText(/Ivory lace/)).toBeInTheDocument()
    next()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Show the outfit, or stay warm?')
    tap(/Both: let the drama come from a veil, cape or coat/)
    next()
    next()
    tap('Dark and dramatic')
    next()
    tap(/A stone from the shore/)
    next()
    fireEvent.change(screen.getByLabelText('Your line'), { target: { value: 'Simul, tempestas sumus.' } })
    next()
    tap('Golden hour')
    next()
    next()
    expect(screen.getByText('Finished with "split-rock"')).toBeInTheDocument()
  })
})
