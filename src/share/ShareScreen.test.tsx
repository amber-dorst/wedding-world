import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { decodeShare } from '../domain/share'
import { NORTH_SHORE } from '../test/fixtures'
import { ShareScreen } from './ShareScreen'

function sharedFromLink(): ReturnType<typeof decodeShare> {
  const value = (screen.getByLabelText('A link anyone can open') as HTMLInputElement).value
  return decodeShare(value.split('#/b/')[1])
}

describe('ShareScreen', () => {
  it('shares without names or month until they are switched on', () => {
    render(<ShareScreen answers={NORTH_SHORE} onBack={() => {}} />)
    expect(sharedFromLink()?.people?.[0].name).toBe('')
    expect(sharedFromLink()?.timing).toBeUndefined()
    fireEvent.click(screen.getByLabelText('Names of your people'))
    fireEvent.click(screen.getByLabelText('The month'))
    expect(sharedFromLink()?.people?.[0].name).toBe('Emily')
    expect(sharedFromLink()?.timing?.planA).toEqual({ year: 2028, month: 10 })
  })

  it('offers all four cards', () => {
    render(<ShareScreen answers={NORTH_SHORE} onBack={() => {}} />)
    for (const name of [/Story/, /Pin/, /Square/, /For your stylist/]) expect(screen.getByRole('button', { name })).toBeEnabled()
  })
})
