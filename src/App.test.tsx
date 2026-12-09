import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    location.hash = ''
  })

  it('shows the headline and starts the session', async () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Design your wedding')
    fireEvent.click(screen.getByRole('button', { name: 'Start your board' }))
    expect(await screen.findByText(/Chapter 1 of 7/)).toBeInTheDocument()
  })
})
