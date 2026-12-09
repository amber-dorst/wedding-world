import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { deviceRepository } from '../data/deviceRepository'
import { SESSION_KEY } from '../session/storage'
import { NORTH_SHORE } from '../test/fixtures'

function openPlan() {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ version: 1, stepIndex: 18, finished: true, answers: NORTH_SHORE }))
  location.hash = '/board'
  render(<App backend={{ device: deviceRepository() }} />)
  fireEvent.click(screen.getByRole('button', { name: 'Start planning it' }))
}

describe('the plan', () => {
  beforeEach(() => {
    localStorage.clear()
    location.hash = ''
  })

  it('shows every visible element with its state and next date', async () => {
    openPlan()
    const list = await screen.findByRole('tabpanel', { name: 'Elements' })
    const buttons = within(list).getAllByRole('button').filter((b) => b.className.includes('element '))
    expect(buttons).toHaveLength(11)
    expect(within(list).getByRole('button', { name: /Photo and video/ })).toHaveTextContent(/Dreaming.*Decide by/)
    expect(screen.getByRole('button', { name: 'Show Music' })).toBeInTheDocument()
  })

  it('carries an element from dreaming to booked and rolls up its cost', async () => {
    openPlan()
    fireEvent.click(await screen.findByRole('button', { name: /Photo and video/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Booked' }))
    fireEvent.change(screen.getByLabelText('Actual'), { target: { value: '$4,200' } })
    fireEvent.change(screen.getByLabelText('Paid'), { target: { value: '1000' } })
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Photo by us' } })
    fireEvent.click(screen.getAllByRole('button', { name: 'Back to the plan' })[0])
    const costs = await screen.findByLabelText('Costs')
    expect(costs).toHaveTextContent('Committed$4,200')
    expect(costs).toHaveTextContent('Paid$1,000')
    expect(screen.getByRole('button', { name: /Photo by us/ })).toHaveTextContent('Booked')
    expect(screen.getByText('1 of 11 booked or done.')).toBeInTheDocument()
  })

  it('adds an element of their own and shows the timeline and the day', async () => {
    openPlan()
    fireEvent.change(await screen.findByLabelText('Add something of your own'), { target: { value: 'Our dog' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByRole('button', { name: /Our dog/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Timeline' }))
    expect(await screen.findByLabelText('Today')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add these dates to our calendar' })).toBeEnabled()

    fireEvent.click(screen.getByRole('tab', { name: 'The day' }))
    expect(await screen.findByText('Vows')).toBeInTheDocument()
  })

  it('puts day-of details into the run of show', async () => {
    openPlan()
    fireEvent.click(await screen.findByRole('button', { name: /Flowers/ }))
    fireEvent.change(await screen.findByLabelText('Time'), { target: { value: '13:00' } })
    fireEvent.change(screen.getByLabelText('What happens'), { target: { value: 'Pick up the bouquet' } })
    fireEvent.click(screen.getAllByRole('button', { name: 'Add' }).at(-1)!)
    fireEvent.click(screen.getAllByRole('button', { name: 'Back to the plan' })[0])
    fireEvent.click(await screen.findByRole('tab', { name: 'The day' }))
    expect(await screen.findByText('Pick up the bouquet')).toBeInTheDocument()
    expect(screen.getByText('1:00 pm')).toBeInTheDocument()
  })
})
