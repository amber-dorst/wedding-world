import { fireEvent, render, screen } from '@testing-library/react'
import { useEffect, useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { Answers } from '../domain/types'
import { BoardScreen } from './BoardScreen'

const answers: Answers = {
  motif: { kind: 'ring', description: 'Opal, white at the center, wrapped in black' },
  guests: ['kids', 'parent'],
  people: [{ name: 'Emily', role: 'Carries the rings' }],
  timing: { planA: { year: 2028, month: 10 } },
  homeRegion: 'us-midwest',
  landscape: 'cliffs-water',
  worldId: 'storm-lighthouse',
  placeId: 'split-rock',
  tensions: { 'show-or-warm': 'both' },
  flowers: 'dark',
  rituals: ['shore-stones'],
  line: 'Simul, tempestas sumus.',
  timeOfDay: 'golden-hour',
}

const seen: { latest: Answers } = { latest: answers }
function Harness() {
  const [a, setA] = useState(answers)
  useEffect(() => {
    seen.latest = a
  }, [a])
  return <BoardScreen answers={a} onChange={(p) => setA({ ...a, ...p })} onEdit={() => {}} />
}

describe('BoardScreen', () => {
  it('shows the place, the look, the day and the line', () => {
    render(<Harness />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Split Rock Lighthouse, October')
    expect(screen.getByText(/Let the drama come from a veil, cape or coat/)).toBeInTheDocument()
    expect(screen.getByText('Emily: Carries the rings')).toBeInTheDocument()
    expect(screen.getByText('Vows')).toBeInTheDocument()
    expect(screen.getByText('Simul, tempestas sumus.')).toBeInTheDocument()
  })

  it('lets the couple trim the estimate when it is too high, and keeps their answer as the budget', () => {
    render(<Harness />)
    const range = () => screen.getByText(/^\$[\d.]+k to \$[\d.]+k$/).textContent
    const before = range()
    fireEvent.click(screen.getByRole('button', { name: 'Too high' }))
    fireEvent.click(screen.getByLabelText(/Make your own flowers/))
    fireEvent.click(screen.getByLabelText(/Two fewer nights/))
    expect(range()).not.toBe(before)
    expect(seen.latest.budget?.feedback).toBe('too-high')
    expect(seen.latest.budget?.trims).toEqual(['diy-flowers', 'fewer-nights'])
    expect(seen.latest.budget?.accepted?.high).toBeGreaterThan(0)
  })

  it('saves the estimate as the budget when it is about right', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'About right' }))
    expect(screen.getByText(/Saved as your budget/)).toBeInTheDocument()
    expect(seen.latest.budget?.feedback).toBe('about-right')
  })
})
