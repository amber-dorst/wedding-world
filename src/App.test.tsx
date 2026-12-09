import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App shell', () => {
  it('shows the headline and a way to start', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Design your wedding')
    expect(screen.getByRole('button', { name: 'Start your board' })).toBeInTheDocument()
  })
})
